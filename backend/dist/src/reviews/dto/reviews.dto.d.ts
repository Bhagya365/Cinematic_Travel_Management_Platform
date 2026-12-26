import { ReviewStatus } from '@prisma/client';
export declare class CreateReviewDto {
    bookingId: string;
    rating: number;
    comment: string;
}
export declare class ModerateReviewDto {
    status: ReviewStatus;
    adminReply?: string;
}
