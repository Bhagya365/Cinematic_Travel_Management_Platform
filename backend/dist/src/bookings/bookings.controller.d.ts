import { AuthUserPayload } from '../common/decorators/current-user.decorator';
import { BookingsService } from './bookings.service';
import { CancelBookingDto, CreateBookingDto } from './dto/bookings.dto';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(userId: string, dto: CreateBookingDto): Promise<{
        package: {
            destination: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                slug: string;
                country: string;
                description: string;
                locationInfo: string | null;
                mainImage: string;
                additionalImages: string[];
                sortOrder: number;
            };
            images: {
                id: string;
                createdAt: Date;
                sortOrder: number;
                packageId: string;
                url: string;
                altText: string | null;
                isPrimary: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            destinationId: string;
            title: string;
            shortDescription: string;
            fullDescription: string;
            price: import("@prisma/client/runtime/library").Decimal;
            durationDays: number;
            durationNights: number;
            durationLabel: string;
            includedServices: string[];
            excludedServices: string[];
            maxTravellers: number;
            isAvailable: boolean;
            isPublished: boolean;
            isFeatured: boolean;
        };
        customer: {
            id: string;
            email: string;
            fullName: string;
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
    }>;
    findMyBookings(userId: string): Promise<({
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
            destination: {
                id: string;
                name: string;
                slug: string;
                country: string;
            };
            images: {
                id: string;
                createdAt: Date;
                sortOrder: number;
                packageId: string;
                url: string;
                altText: string | null;
                isPrimary: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            destinationId: string;
            title: string;
            shortDescription: string;
            fullDescription: string;
            price: import("@prisma/client/runtime/library").Decimal;
            durationDays: number;
            durationNights: number;
            durationLabel: string;
            includedServices: string[];
            excludedServices: string[];
            maxTravellers: number;
            isAvailable: boolean;
            isPublished: boolean;
            isFeatured: boolean;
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
        review: {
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
        } | null;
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
    findOne(id: string, user: AuthUserPayload): Promise<{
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
            destination: {
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                slug: string;
                country: string;
                description: string;
                locationInfo: string | null;
                mainImage: string;
                additionalImages: string[];
                sortOrder: number;
            };
            images: {
                id: string;
                createdAt: Date;
                sortOrder: number;
                packageId: string;
                url: string;
                altText: string | null;
                isPrimary: boolean;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            destinationId: string;
            title: string;
            shortDescription: string;
            fullDescription: string;
            price: import("@prisma/client/runtime/library").Decimal;
            durationDays: number;
            durationNights: number;
            durationLabel: string;
            includedServices: string[];
            excludedServices: string[];
            maxTravellers: number;
            isAvailable: boolean;
            isPublished: boolean;
            isFeatured: boolean;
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
        review: {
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
        } | null;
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
    cancel(id: string, userId: string, dto: CancelBookingDto): Promise<{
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
}
