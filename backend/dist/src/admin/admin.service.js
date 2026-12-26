"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    notificationsService;
    constructor(prisma, notificationsService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
    }
    async getDashboardStats() {
        const [totalCustomers, totalDestinations, totalPackages, totalBookings, pendingBookings, confirmedBookings, paymentAgg, recentInquiries, recentBookings,] = await Promise.all([
            this.prisma.user.count({ where: { role: client_1.Role.CUSTOMER } }),
            this.prisma.destination.count(),
            this.prisma.package.count(),
            this.prisma.booking.count(),
            this.prisma.booking.count({ where: { status: client_1.BookingStatus.PENDING } }),
            this.prisma.booking.count({ where: { status: client_1.BookingStatus.CONFIRMED } }),
            this.prisma.payment.aggregate({
                where: { status: client_1.PaymentStatus.SUCCESS },
                _sum: { amount: true },
                _count: { id: true },
            }),
            this.prisma.inquiry.findMany({
                orderBy: { createdAt: 'desc' },
                take: 6,
            }),
            this.prisma.booking.findMany({
                orderBy: { createdAt: 'desc' },
                take: 6,
                include: {
                    customer: { select: { id: true, fullName: true, email: true } },
                    package: { select: { id: true, title: true } },
                },
            }),
        ]);
        return {
            totalCustomers,
            totalDestinations,
            totalPackages,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            totalSuccessfulPaymentsCount: paymentAgg._count.id,
            totalSuccessfulPaymentsAmount: Number(paymentAgg._sum.amount || 0),
            recentInquiries,
            recentBookings,
        };
    }
    async getBookings(query) {
        const where = {};
        if (query.status) {
            where.status = query.status;
        }
        if (query.search?.trim()) {
            const term = query.search.trim();
            where.OR = [
                { bookingReference: { contains: term, mode: 'insensitive' } },
                { customer: { fullName: { contains: term, mode: 'insensitive' } } },
                { customer: { email: { contains: term, mode: 'insensitive' } } },
                { package: { title: { contains: term, mode: 'insensitive' } } },
            ];
        }
        return this.prisma.booking.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                customer: { select: { id: true, fullName: true, email: true, phone: true } },
                package: { select: { id: true, title: true, slug: true } },
                travellers: true,
                payments: { orderBy: { createdAt: 'desc' } },
            },
        });
    }
    async updateBookingStatus(id, dto) {
        const existing = await this.prisma.booking.findUnique({
            where: { id },
            include: {
                customer: { select: { id: true, email: true } },
                package: { select: { title: true } },
            },
        });
        if (!existing)
            throw new common_1.NotFoundException('Booking not found.');
        if (existing.status === client_1.BookingStatus.CANCELLED &&
            dto.status !== client_1.BookingStatus.CANCELLED) {
            throw new common_1.BadRequestException('Cannot reactivate an already cancelled booking.');
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            if (dto.status === client_1.BookingStatus.CANCELLED &&
                existing.status !== client_1.BookingStatus.CANCELLED &&
                existing.availabilityId) {
                await tx.$executeRaw `
          UPDATE "PackageAvailability"
          SET "bookedCount" = GREATEST(0, "bookedCount" - ${existing.travellerCount}),
              "updatedAt" = NOW()
          WHERE "id" = ${existing.availabilityId}
        `;
            }
            return tx.booking.update({
                where: { id },
                data: {
                    status: dto.status,
                    ...(dto.notes !== undefined ? { notes: dto.notes.trim() } : {}),
                },
                include: {
                    customer: { select: { id: true, fullName: true, email: true } },
                    package: { select: { id: true, title: true } },
                },
            });
        });
        await this.notificationsService.notifyUser({
            userId: existing.customerId,
            email: existing.customer.email,
            title: `Booking Status Updated (${existing.bookingReference})`,
            message: `Your booking for ${existing.package.title} is now ${dto.status}.`,
            type: client_1.NotificationType.BOOKING,
            link: `/profile`,
        });
        return updated;
    }
    async getUsers() {
        return this.prisma.user.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
                _count: {
                    select: { bookings: true, payments: true, reviews: true },
                },
            },
        });
    }
    async updateUserStatus(id, isActive, adminId) {
        if (id === adminId && !isActive) {
            throw new common_1.BadRequestException('Administrators cannot disable their own account.');
        }
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('User not found.');
        return this.prisma.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                isActive: true,
            },
        });
    }
    async getPayments() {
        return this.prisma.payment.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                customer: { select: { id: true, fullName: true, email: true } },
                booking: {
                    select: {
                        id: true,
                        bookingReference: true,
                        package: { select: { title: true } },
                    },
                },
            },
        });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], AdminService);
//# sourceMappingURL=admin.service.js.map