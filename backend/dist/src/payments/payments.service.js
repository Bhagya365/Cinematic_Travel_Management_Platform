"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const stripe_1 = require("stripe");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    prisma;
    configService;
    notificationsService;
    logger = new common_1.Logger(PaymentsService_1.name);
    stripeClient = null;
    constructor(prisma, configService, notificationsService) {
        this.prisma = prisma;
        this.configService = configService;
        this.notificationsService = notificationsService;
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeKey && stripeKey.startsWith('sk_')) {
            this.stripeClient = new stripe_1.default(stripeKey);
        }
    }
    async createCheckout(customerId, dto) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: dto.bookingId },
            include: {
                package: true,
                customer: { select: { id: true, fullName: true, email: true, phone: true } },
            },
        });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found.');
        if (booking.customerId !== customerId) {
            throw new common_1.ForbiddenException('You do not have access to pay for this booking.');
        }
        if (booking.status === client_1.BookingStatus.CANCELLED) {
            throw new common_1.BadRequestException('Cannot pay for a cancelled booking.');
        }
        if (booking.paymentStatus === client_1.PaymentStatus.SUCCESS) {
            throw new common_1.BadRequestException('Booking has already been paid.');
        }
        const provider = dto.provider ||
            this.configService.get('DEFAULT_PAYMENT_PROVIDER') ||
            client_1.PaymentProvider.STRIPE;
        const transactionRef = `PAY-${Date.now()}-${(0, crypto_1.randomBytes)(3).toString('hex').toUpperCase()}`;
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        const payment = await this.prisma.payment.create({
            data: {
                bookingId: booking.id,
                customerId,
                provider,
                amount: booking.totalAmount,
                currency: 'USD',
                status: client_1.PaymentStatus.PENDING,
                transactionRef,
            },
        });
        if (provider === client_1.PaymentProvider.STRIPE) {
            if (!this.stripeClient) {
                return {
                    configured: false,
                    provider,
                    payment,
                    message: 'Stripe credentials (STRIPE_SECRET_KEY) are not configured. Payment record created as PENDING; payments are only marked SUCCESS via verified server-side webhook.',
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
        const merchantId = this.configService.get('PAYHERE_MERCHANT_ID');
        const merchantSecret = this.configService.get('PAYHERE_MERCHANT_SECRET');
        if (!merchantId || !merchantSecret) {
            return {
                configured: false,
                provider: client_1.PaymentProvider.PAYHERE,
                payment,
                message: 'PayHere credentials (PAYHERE_MERCHANT_ID / PAYHERE_MERCHANT_SECRET) are not configured. Payment record created as PENDING; payments are only marked SUCCESS via verified server-side notify_url webhook.',
            };
        }
        const amountFormatted = Number(booking.totalAmount).toFixed(2);
        const currency = 'USD';
        const hashedSecret = (0, crypto_1.createHash)('md5').update(merchantSecret).digest('hex').toUpperCase();
        const hash = (0, crypto_1.createHash)('md5')
            .update(`${merchantId}${transactionRef}${amountFormatted}${currency}${hashedSecret}`)
            .digest('hex')
            .toUpperCase();
        return {
            configured: true,
            provider: client_1.PaymentProvider.PAYHERE,
            payment,
            sandboxUrl: 'https://sandbox.payhere.lk/pay/checkout',
            formParams: {
                merchant_id: merchantId,
                return_url: `${frontendUrl}/profile?payment=returned&ref=${transactionRef}`,
                cancel_url: `${frontendUrl}/profile?payment=cancelled&ref=${transactionRef}`,
                notify_url: `${this.configService.get('BACKEND_PUBLIC_URL') || 'http://localhost:4000'}/api/payments/webhook/payhere`,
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
    async getMyPayments(customerId) {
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
    async handleStripeWebhook(rawBody, signature) {
        const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
        if (!this.stripeClient || !webhookSecret) {
            throw new common_1.BadRequestException('Stripe webhook verification is not configured.');
        }
        if (!rawBody || !signature) {
            throw new common_1.UnauthorizedException('Missing Stripe signature or raw request body.');
        }
        let event;
        try {
            event = this.stripeClient.webhooks.constructEvent(rawBody, signature, webhookSecret);
        }
        catch (err) {
            this.logger.warn(`Invalid Stripe webhook signature: ${err.message}`);
            throw new common_1.UnauthorizedException('Invalid Stripe webhook signature.');
        }
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const paymentId = session.metadata?.paymentId;
            if (paymentId) {
                await this.markPaymentOutcome(paymentId, client_1.PaymentStatus.SUCCESS, {
                    stripeEventId: event.id,
                    sessionId: session.id,
                });
            }
        }
        else if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
            const obj = event.data.object;
            if (obj.metadata?.paymentId) {
                await this.markPaymentOutcome(obj.metadata.paymentId, client_1.PaymentStatus.FAILED, {
                    stripeEventId: event.id,
                });
            }
        }
        return { received: true };
    }
    async handlePayHereWebhook(payload) {
        const merchantId = this.configService.get('PAYHERE_MERCHANT_ID');
        const merchantSecret = this.configService.get('PAYHERE_MERCHANT_SECRET');
        if (!merchantId || !merchantSecret) {
            throw new common_1.BadRequestException('PayHere webhook verification is not configured.');
        }
        const { order_id, payhere_amount, payhere_currency, status_code, md5sig } = payload;
        const hashedSecret = (0, crypto_1.createHash)('md5').update(merchantSecret).digest('hex').toUpperCase();
        const expectedSig = (0, crypto_1.createHash)('md5')
            .update(`${merchantId}${order_id}${payhere_amount}${payhere_currency}${status_code}${hashedSecret}`)
            .digest('hex')
            .toUpperCase();
        if (!md5sig || md5sig.toUpperCase() !== expectedSig) {
            throw new common_1.UnauthorizedException('Invalid PayHere webhook signature.');
        }
        const payment = await this.prisma.payment.findUnique({
            where: { transactionRef: order_id },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment reference not found.');
        }
        const outcome = status_code === '2'
            ? client_1.PaymentStatus.SUCCESS
            : status_code === '0'
                ? client_1.PaymentStatus.PENDING
                : client_1.PaymentStatus.FAILED;
        await this.markPaymentOutcome(payment.id, outcome, payload);
        return { received: true };
    }
    async markPaymentOutcome(paymentId, status, gatewayPayload) {
        const payment = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.payment.update({
                where: { id: paymentId },
                data: {
                    status,
                    gatewayPayload: gatewayPayload,
                    ...(status === client_1.PaymentStatus.SUCCESS ? { paidAt: new Date() } : {}),
                },
                include: {
                    booking: { include: { package: true, customer: { select: { email: true } } } },
                },
            });
            await tx.booking.update({
                where: { id: updated.bookingId },
                data: {
                    paymentStatus: status,
                    ...(status === client_1.PaymentStatus.SUCCESS ? { status: client_1.BookingStatus.CONFIRMED } : {}),
                },
            });
            return updated;
        });
        await this.notificationsService.notifyUser({
            userId: payment.customerId,
            email: payment.booking.customer.email,
            title: `Payment ${status} (${payment.booking.bookingReference})`,
            message: status === client_1.PaymentStatus.SUCCESS
                ? `Your payment of $${payment.amount} for ${payment.booking.package.title} has been verified and your booking is confirmed.`
                : `Payment update for ${payment.booking.package.title}: status is now ${status}.`,
            type: client_1.NotificationType.PAYMENT,
            link: `/profile`,
        });
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        notifications_service_1.NotificationsService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map