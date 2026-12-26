import { Request } from 'express';
import { CreateCheckoutDto } from './dto/payments.dto';
import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    createCheckout(userId: string, dto: CreateCheckoutDto): Promise<{
        configured: boolean;
        provider: "STRIPE";
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            customerId: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            provider: import(".prisma/client").$Enums.PaymentProvider;
            amount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: import("@prisma/client/runtime/library").JsonValue | null;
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
            amount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: import("@prisma/client/runtime/library").JsonValue | null;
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
            amount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: import("@prisma/client/runtime/library").JsonValue | null;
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
            amount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: import("@prisma/client/runtime/library").JsonValue | null;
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
    getMyPayments(userId: string): Promise<({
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
        amount: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        transactionRef: string | null;
        gatewaySessionId: string | null;
        gatewayPayload: import("@prisma/client/runtime/library").JsonValue | null;
        paidAt: Date | null;
        bookingId: string;
    })[]>;
    handleStripeWebhook(req: Request & {
        rawBody?: Buffer;
    }, signature?: string): Promise<{
        received: boolean;
    }>;
    handlePayHereWebhook(payload: Record<string, string>): Promise<{
        received: boolean;
    }>;
}
