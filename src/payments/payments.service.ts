import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BookingStatus, NotificationType, PaymentProvider, PaymentStatus, Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'crypto';
import Stripe from 'stripe';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCheckoutDto } from './dto/payments.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private stripeClient: Stripe | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey && stripeKey.startsWith('sk_')) {
      this.stripeClient = new Stripe(stripeKey);
    }
  }

  async createCheckout(customerId: string, dto: CreateCheckoutDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: {
        package: true,
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
      },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.customerId !== customerId) {
      throw new ForbiddenException('You do not have access to pay for this booking.');
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Cannot pay for a cancelled booking.');
    }
    if (booking.paymentStatus === PaymentStatus.SUCCESS) {
      throw new BadRequestException('Booking has already been paid.');
    }

    const provider =
      dto.provider ||
      (this.configService.get<string>('DEFAULT_PAYMENT_PROVIDER') as PaymentProvider) ||
      PaymentProvider.STRIPE;

    const transactionRef = `PAY-${Date.now()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const payment = await this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        customerId,
        provider,
        amount: booking.totalAmount,
        currency: 'USD',
        status: PaymentStatus.PENDING,
        transactionRef,
      },
    });

    if (provider === PaymentProvider.STRIPE) {
      if (!this.stripeClient) {
        return {
          configured: false,
          provider,
          payment,
          message:
            'Stripe credentials (STRIPE_SECRET_KEY) are not configured. Payment record created as PENDING; payments are only marked SUCCESS via verified server-side webhook.',
        };
      }

      const session = await this.stripeClient.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        customer_email: booking.customer.email,
        line_items: [
          {
            quantity: booking.travellerCount,
            price_data: {
              currency: 'usd',
              unit_amount: Math.round(Number(booking.package.price) * 100),
              product_data: {
                name: booking.package.title,
                description: `Booking ${booking.bookingReference} · ${booking.travellerCount} traveller(s)`,
              },
            },
          },
        ],
        metadata: {
          paymentId: payment.id,
          bookingId: booking.id,
          transactionRef,
        },
        success_url: `${frontendUrl}/profile?payment=returned&ref=${transactionRef}`,
        cancel_url: `${frontendUrl}/profile?payment=cancelled&ref=${transactionRef}`,
      });

      const updatedPayment = await this.prisma.payment.update({
        where: { id: payment.id },
        data: { gatewaySessionId: session.id },
      });

      return {
        configured: true,
        provider,
        payment: updatedPayment,
        checkoutUrl: session.url,
        sessionId: session.id,
      };
    }

    // PayHere sandbox integration structure
    const merchantId = this.configService.get<string>('PAYHERE_MERCHANT_ID');
    const merchantSecret = this.configService.get<string>('PAYHERE_MERCHANT_SECRET');

    if (!merchantId || !merchantSecret) {
      return {
        configured: false,
        provider: PaymentProvider.PAYHERE,
        payment,
        message:
          'PayHere credentials (PAYHERE_MERCHANT_ID / PAYHERE_MERCHANT_SECRET) are not configured. Payment record created as PENDING; payments are only marked SUCCESS via verified server-side notify_url webhook.',
      };
    }

    const amountFormatted = Number(booking.totalAmount).toFixed(2);
    const currency = 'USD';
    const hashedSecret = createHash('md5').update(merchantSecret).digest('hex').toUpperCase();
    const hash = createHash('md5')
      .update(`${merchantId}${transactionRef}${amountFormatted}${currency}${hashedSecret}`)
      .digest('hex')
      .toUpperCase();

    return {
      configured: true,
      provider: PaymentProvider.PAYHERE,
      payment,
      sandboxUrl: 'https://sandbox.payhere.lk/pay/checkout',
      formParams: {
        merchant_id: merchantId,
        return_url: `${frontendUrl}/profile?payment=returned&ref=${transactionRef}`,
        cancel_url: `${frontendUrl}/profile?payment=cancelled&ref=${transactionRef}`,
        notify_url: `${this.configService.get<string>('BACKEND_PUBLIC_URL') || 'http://localhost:4000'}/api/payments/webhook/payhere`,
        order_id: transactionRef,
        items: booking.package.title,
        currency,
        amount: amountFormatted,
        first_name: booking.customer.fullName.split(' ')[0] || booking.customer.fullName,
        last_name: booking.customer.fullName.split(' ').slice(1).join(' ') || 'Traveller',
        email: booking.customer.email,
        phone: booking.customer.phone || '0000000000',
        address: 'Cinematic Travels',
        city: 'Colombo',
        country: 'Sri Lanka',
        hash,
      },
    };
  }

  async getMyPayments(customerId: string) {
    return this.prisma.payment.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        booking: {
          select: {
            id: true,
            bookingReference: true,
            travelDate: true,
            status: true,
            package: { select: { id: true, title: true, slug: true } },
          },
        },
      },
    });
  }

  async handleStripeWebhook(rawBody: Buffer | undefined, signature: string | undefined) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!this.stripeClient || !webhookSecret) {
      throw new BadRequestException('Stripe webhook verification is not configured.');
    }
    if (!rawBody || !signature) {
      throw new UnauthorizedException('Missing Stripe signature or raw request body.');
    }

    let event: Stripe.Event;
    try {
      event = this.stripeClient.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (err) {
      this.logger.warn(`Invalid Stripe webhook signature: ${(err as Error).message}`);
      throw new UnauthorizedException('Invalid Stripe webhook signature.');
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const paymentId = session.metadata?.paymentId;
      if (paymentId) {
        await this.markPaymentOutcome(paymentId, PaymentStatus.SUCCESS, {
          stripeEventId: event.id,
          sessionId: session.id,
        });
      }
    } else if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
      const obj = event.data.object as { metadata?: { paymentId?: string } };
      if (obj.metadata?.paymentId) {
        await this.markPaymentOutcome(obj.metadata.paymentId, PaymentStatus.FAILED, {
          stripeEventId: event.id,
        });
      }
    }

    return { received: true };
  }

  async handlePayHereWebhook(payload: Record<string, string>) {
    const merchantId = this.configService.get<string>('PAYHERE_MERCHANT_ID');
    const merchantSecret = this.configService.get<string>('PAYHERE_MERCHANT_SECRET');

    if (!merchantId || !merchantSecret) {
      throw new BadRequestException('PayHere webhook verification is not configured.');
    }

    const { order_id, payhere_amount, payhere_currency, status_code, md5sig } = payload;
    const hashedSecret = createHash('md5').update(merchantSecret).digest('hex').toUpperCase();
    const expectedSig = createHash('md5')
      .update(`${merchantId}${order_id}${payhere_amount}${payhere_currency}${status_code}${hashedSecret}`)
      .digest('hex')
      .toUpperCase();

    if (!md5sig || md5sig.toUpperCase() !== expectedSig) {
      throw new UnauthorizedException('Invalid PayHere webhook signature.');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { transactionRef: order_id },
    });
    if (!payment) {
      throw new NotFoundException('Payment reference not found.');
    }

    const outcome =
      status_code === '2'
        ? PaymentStatus.SUCCESS
        : status_code === '0'
          ? PaymentStatus.PENDING
          : PaymentStatus.FAILED;

    await this.markPaymentOutcome(payment.id, outcome, payload);
    return { received: true };
  }

  private async markPaymentOutcome(
    paymentId: string,
    status: PaymentStatus,
    gatewayPayload: Record<string, unknown>,
  ) {
    const payment = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status,
          gatewayPayload: gatewayPayload as Prisma.InputJsonValue,
          ...(status === PaymentStatus.SUCCESS ? { paidAt: new Date() } : {}),
        },
        include: {
          booking: { include: { package: true, customer: { select: { email: true } } } },
        },
      });

      await tx.booking.update({
        where: { id: updated.bookingId },
        data: {
          paymentStatus: status,
          ...(status === PaymentStatus.SUCCESS ? { status: BookingStatus.CONFIRMED } : {}),
        },
      });

      return updated;
    });

    await this.notificationsService.notifyUser({
      userId: payment.customerId,
      email: payment.booking.customer.email,
      title: `Payment ${status} (${payment.booking.bookingReference})`,
      message:
        status === PaymentStatus.SUCCESS
          ? `Your payment of $${payment.amount} for ${payment.booking.package.title} has been verified and your booking is confirmed.`
          : `Payment update for ${payment.booking.package.title}: status is now ${status}.`,
      type: NotificationType.PAYMENT,
      link: `/profile`,
    });
  }
}
