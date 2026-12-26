import { ContentService } from '../content/content.service';
import { UpdateInquiryDto } from '../inquiries/dto/inquiries.dto';
import { InquiriesService } from '../inquiries/inquiries.service';
import { ModerateReviewDto } from '../reviews/dto/reviews.dto';
import { ReviewsService } from '../reviews/reviews.service';
import { AdminService } from './admin.service';
import { AdminBookingQueryDto, AdminUpdateBookingDto, AdminUpdateContentDto, AdminUpdateUserStatusDto } from './dto/admin.dto';
export declare class AdminController {
    private readonly adminService;
    private readonly inquiriesService;
    private readonly reviewsService;
    private readonly contentService;
    constructor(adminService: AdminService, inquiriesService: InquiriesService, reviewsService: ReviewsService, contentService: ContentService);
    getDashboard(): Promise<{
        totalCustomers: number;
        totalDestinations: number;
        totalPackages: number;
        totalBookings: number;
        pendingBookings: number;
        confirmedBookings: number;
        totalSuccessfulPaymentsCount: number;
        totalSuccessfulPaymentsAmount: number;
        recentInquiries: {
            id: string;
            email: string;
            fullName: string;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.InquiryStatus;
            message: string;
            preferredDestination: string | null;
            adminNotes: string | null;
            ipHash: string | null;
        }[];
        recentBookings: ({
            package: {
                id: string;
                title: string;
            };
            customer: {
                id: string;
                email: string;
                fullName: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            packageId: string;
            travelDate: Date;
            bookingReference: string;
            customerId: string;
            availabilityId: string | null;
            travellerCount: number;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            bookingDate: Date;
            status: import(".prisma/client").$Enums.BookingStatus;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            cancellationRequested: boolean;
            cancellationReason: string | null;
            notes: string | null;
        })[];
    }>;
    getBookings(query: AdminBookingQueryDto): Promise<({
        payments: {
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
        }[];
        package: {
            id: string;
            slug: string;
            title: string;
        };
        customer: {
            id: string;
            email: string;
            fullName: string;
            phone: string | null;
        };
        travellers: {
            id: string;
            email: string | null;
            fullName: string;
            phone: string | null;
            createdAt: Date;
            age: number | null;
            passportNumber: string | null;
            nationality: string | null;
            specialRequests: string | null;
            bookingId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        packageId: string;
        travelDate: Date;
        bookingReference: string;
        customerId: string;
        availabilityId: string | null;
        travellerCount: number;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        bookingDate: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        cancellationRequested: boolean;
        cancellationReason: string | null;
        notes: string | null;
    })[]>;
    updateBooking(id: string, dto: AdminUpdateBookingDto): Promise<{
        package: {
            id: string;
            title: string;
        };
        customer: {
            id: string;
            email: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        packageId: string;
        travelDate: Date;
        bookingReference: string;
        customerId: string;
        availabilityId: string | null;
        travellerCount: number;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        bookingDate: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        cancellationRequested: boolean;
        cancellationReason: string | null;
        notes: string | null;
    }>;
    getUsers(): Promise<{
        id: string;
        email: string;
        fullName: string;
        phone: string | null;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        createdAt: Date;
        _count: {
            bookings: number;
            payments: number;
            reviews: number;
        };
    }[]>;
    updateUserStatus(id: string, dto: AdminUpdateUserStatusDto, adminId: string): Promise<{
        id: string;
        email: string;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
    }>;
    getPayments(): Promise<({
        customer: {
            id: string;
            email: string;
            fullName: string;
        };
        booking: {
            id: string;
            package: {
                title: string;
            };
            bookingReference: string;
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
    getInquiries(): Promise<{
        id: string;
        email: string;
        fullName: string;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.InquiryStatus;
        message: string;
        preferredDestination: string | null;
        adminNotes: string | null;
        ipHash: string | null;
    }[]>;
    updateInquiry(id: string, dto: UpdateInquiryDto): Promise<{
        id: string;
        email: string;
        fullName: string;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.InquiryStatus;
        message: string;
        preferredDestination: string | null;
        adminNotes: string | null;
        ipHash: string | null;
    }>;
    getReviews(): Promise<({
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
    moderateReview(id: string, dto: ModerateReviewDto): Promise<{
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
    updateContent(key: string, dto: AdminUpdateContentDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        key: string;
        content: import("@prisma/client/runtime/library").JsonValue;
    }>;
}
