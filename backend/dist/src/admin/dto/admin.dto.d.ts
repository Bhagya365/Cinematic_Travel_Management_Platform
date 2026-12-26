import { BookingStatus } from '@prisma/client';
export declare class AdminUpdateBookingDto {
    status: BookingStatus;
    notes?: string;
}
export declare class AdminBookingQueryDto {
    status?: BookingStatus;
    search?: string;
}
export declare class AdminUpdateUserStatusDto {
    isActive: boolean;
}
export declare class AdminUpdateContentDto {
    title?: string;
    content: Record<string, unknown>;
}
