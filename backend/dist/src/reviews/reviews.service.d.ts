import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, ModerateReviewDto } from './dto/reviews.dto';
export declare class ReviewsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(customerId: string, dto: CreateReviewDto): Promise<{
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
    findAllAdmin(): Promise<({
        package: {
            id: string;
            title: string;
        };
        customer: {
            id: string;
            email: string;
            fullName: string;
        };
        booking: {
            id: string;
            bookingReference: string;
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
    moderate(id: string, dto: ModerateReviewDto): Promise<{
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
