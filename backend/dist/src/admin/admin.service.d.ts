import { Prisma } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminBookingQueryDto, AdminUpdateBookingDto } from './dto/admin.dto';
export declare class AdminService {
    private readonly prisma;
    private readonly notificationsService;
    constructor(prisma: PrismaService, notificationsService: NotificationsService);
    getDashboardStats(): Promise<{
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
            totalAmount: Prisma.Decimal;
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
            amount: Prisma.Decimal;
            currency: string;
            transactionRef: string | null;
            gatewaySessionId: string | null;
            gatewayPayload: Prisma.JsonValue | null;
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
        totalAmount: Prisma.Decimal;
        bookingDate: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        cancellationRequested: boolean;
        cancellationReason: string | null;
        notes: string | null;
    })[]>;
    updateBookingStatus(id: string, dto: AdminUpdateBookingDto): Promise<{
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
        totalAmount: Prisma.Decimal;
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
    updateUserStatus(id: string, isActive: boolean, adminId: string): Promise<{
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
        amount: Prisma.Decimal;
        currency: string;
        transactionRef: string | null;
        gatewaySessionId: string | null;
        gatewayPayload: Prisma.JsonValue | null;
        paidAt: Date | null;
        bookingId: string;
    })[]>;
}
