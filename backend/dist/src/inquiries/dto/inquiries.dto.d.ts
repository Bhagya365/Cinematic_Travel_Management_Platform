import { InquiryStatus } from '@prisma/client';
export declare class CreateInquiryDto {
    fullName: string;
    email: string;
    phone?: string;
    preferredDestination?: string;
    message: string;
}
export declare class UpdateInquiryDto {
    status?: InquiryStatus;
    adminNotes?: string;
}
