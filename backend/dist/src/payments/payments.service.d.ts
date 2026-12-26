import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCheckoutDto } from './dto/payments.dto';
export declare class PaymentsService {
    private readonly prisma;
    private readonly configService;
    private readonly notificationsService;
    private readonly logger;
    private stripeClient;
    constructor(prisma: PrismaService, configService: ConfigService, notificationsService: NotificationsService);
    createCheckout(customerId: string, dto: CreateCheckoutDto): Promise<{
        configured: boolean;
        provider: "STRIPE";
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            customerId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            amount: Prisma.Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: Prisma.JsonValue | null;
            paidAt: Date | null;
            bookingId: string;
        };
        message: string;
        checkoutUrl?: undefined;
        sessionId?: undefined;
        sandboxUrl?: undefined;
        formParams?: undefined;
    } | {
        configured: boolean;
        provider: "STRIPE";
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            customerId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            amount: Prisma.Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: Prisma.JsonValue | null;
            paidAt: Date | null;
            bookingId: string;
        };
        checkoutUrl: string | null;
        sessionId: string;
        message?: undefined;
        sandboxUrl?: undefined;
        formParams?: undefined;
    } | {
        configured: boolean;
        provider: "PAYHERE";
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            customerId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            amount: Prisma.Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: Prisma.JsonValue | null;
            paidAt: Date | null;
            bookingId: string;
        };
        message: string;
        checkoutUrl?: undefined;
        sessionId?: undefined;
        sandboxUrl?: undefined;
        formParams?: undefined;
    } | {
        configured: boolean;
        provider: "PAYHERE";
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            customerId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            amount: Prisma.Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: Prisma.JsonValue | null;
            paidAt: Date | null;
            bookingId: string;
        };
        sandboxUrl: string;
        formParams: {
            merchant_id: string;
            return_url: string;
            cancel_url: string;
            notify_url: string;
            order_id: string;
            items: string;
            currency: string;
            amount: string;
            first_name: string;
            last_name: string;
            email: string;
            phone: string;
            address: string;
            city: string;
            country: string;
            hash: string;
        };
        message?: undefined;
        checkoutUrl?: undefined;
        sessionId?: undefined;
    }>;
    getMyPayments(customerId: string): Promise<({
        booking: {
            id: string;
            package: {
                id: string;
                slug: string;
                title: string;
            };
            travelDate: Date;
            bookingReference: string;
            status: import(".prisma/client").$Enums.BookingStatus;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        customerId: string;
        status: import(".prisma/client").$Enums.PaymentStatus;
        provider: import(".prisma/client").$Enums.PaymentProvider;
        amount: Prisma.Decimal;
        currency: string;
        transactionRef: string | null;
        gatewaySessionId: string | null;
        gatewayPayload: Prisma.JsonValue | null;
        paidAt: Date | null;
        bookingId: string;
    })[]>;
    handleStripeWebhook(rawBody: Buffer | undefined, signature: string | undefined): Promise<{
        received: boolean;
    }>;
    handlePayHereWebhook(payload: Record<string, string>): Promise<{
        received: boolean;
    }>;
    private markPaymentOutcome;
}
