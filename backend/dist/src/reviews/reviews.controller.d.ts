import { CreateReviewDto } from './dto/reviews.dto';
import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    findPublic(packageId?: string): Promise<({
        package: {
            id: string;
            slug: string;
            destination: {
                name: string;
                country: string;
            };
            title: string;
        };
        customer: {
            id: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        packageId: string;
        customerId: string;
        status: import(".prisma/client").$Enums.ReviewStatus;
        rating: number;
        comment: string;
        adminReply: string | null;
        bookingId: string;
    })[]>;
    create(userId: string, dto: CreateReviewDto): Promise<{
        package: {
            id: string;
            title: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        packageId: string;
        customerId: string;
        status: import(".prisma/client").$Enums.ReviewStatus;
        rating: number;
        comment: string;
        adminReply: string | null;
        bookingId: string;
    }>;
}
