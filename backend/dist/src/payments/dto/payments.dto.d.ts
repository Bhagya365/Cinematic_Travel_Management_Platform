import { PaymentProvider } from '@prisma/client';
export declare class CreateCheckoutDto {
    bookingId: string;
    provider?: PaymentProvider;
}
