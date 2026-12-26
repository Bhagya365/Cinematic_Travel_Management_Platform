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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let BookingsService = class BookingsService {
    prisma;
    notificationsService;
    constructor(prisma, notificationsService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
    }
    generateReference() {
        const year = new Date().getUTCFullYear();
        const rand = (0, crypto_1.randomBytes)(3).toString('hex').toUpperCase();
        return `CT-${year}-${rand}`;
    }
    async createBooking(customerId, dto) {
        if (dto.travellers.length !== dto.travellerCount) {
            throw new common_1.BadRequestException('Number of traveller details must match travellerCount.');
        }
        const travelDate = new Date(dto.travelDate);
        if (Number.isNaN(travelDate.getTime())) {
            throw new common_1.BadRequestException('Invalid travel date.');
        }
        const booking = await this.prisma.$transaction(async (tx) => {
            const pkg = await tx.package.findUnique({
                where: { id: dto.packageId },
                include: { destination: true },
            });
            if (!pkg || !pkg.isPublished || !pkg.isAvailable) {
                throw new common_1.BadRequestException('Selected travel package is not currently available.');
            }
            if (dto.travellerCount > pkg.maxTravellers) {
                throw new common_1.BadRequestException(`Maximum allowed travellers for this package is ${pkg.maxTravellers}.`);
            }
            const duplicate = await tx.booking.findFirst({
                where: {
                    customerId,
                    packageId: pkg.id,
                    travelDate,
                    status: { in: [client_1.BookingStatus.PENDING, client_1.BookingStatus.CONFIRMED] },
                },
            });
            if (duplicate) {
                throw new common_1.ConflictException('You already have an active booking for this package and travel date.');
            }
            const availability = await tx.packageAvailability.findUnique({
                where: {
                    packageId_travelDate: {
                        packageId: pkg.id,
                        travelDate,
                    },
                },
            });
            let availabilityId = null;
            if (availability) {
                if (!availability.isAvailable) {
                    throw new common_1.BadRequestException('Selected travel date is closed.');
                }
                const updated = await tx.$executeRaw `
          UPDATE "PackageAvailability"
          SET "bookedCount" = "bookedCount" + ${dto.travellerCount},
              "updatedAt" = NOW()
          WHERE "id" = ${availability.id}
            AND "isAvailable" = true
            AND ("bookedCount" + ${dto.travellerCount}) <= "totalCapacity"
        `;
                if (updated === 0) {
                    throw new common_1.BadRequestException('Insufficient capacity remaining for the selected travel date.');
                }
                availabilityId = availability.id;
            }
            const totalAmount = (Number(pkg.price) * dto.travellerCount).toFixed(2);
            return tx.booking.create({
                data: {
                    bookingReference: this.generateReference(),
                    customerId,
                    packageId: pkg.id,
                    availabilityId,
                    travelDate,
                    travellerCount: dto.travellerCount,
                    totalAmount,
                    status: client_1.BookingStatus.PENDING,
                    paymentStatus: client_1.PaymentStatus.PENDING,
                    notes: dto.notes?.trim() || null,
                    travellers: {
                        create: dto.travellers.map((t) => ({
                            fullName: t.fullName.trim(),
                            email: t.email?.trim(),
                            phone: t.phone?.trim(),
                            age: t.age,
                            passportNumber: t.passportNumber?.trim(),
                            nationality: t.nationality?.trim(),
                            specialRequests: t.specialRequests?.trim(),
                        })),
                    },
                },
                include: {
                    package: { include: { destination: true, images: true } },
                    travellers: true,
                    customer: { select: { id: true, fullName: true, email: true } },
                },
            });
        });
        await this.notificationsService.notifyUser({
            userId: customerId,
            email: booking.customer.email,
            title: `Booking Created (${booking.bookingReference})`,
            message: `Your reservation for ${booking.package.title} (${booking.travellerCount} travellers) is created and awaiting payment.`,
            type: client_1.NotificationType.BOOKING,
            link: `/bookings/${booking.id}`,
        });
        return booking;
    }
    async findMyBookings(customerId) {
        return this.prisma.booking.findMany({
            where: { customerId },
            orderBy: { createdAt: 'desc' },
            include: {
                package: {
                    include: {
                        destination: { select: { id: true, name: true, slug: true, country: true } },
                        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
                    },
                },
                travellers: true,
                payments: { orderBy: { createdAt: 'desc' } },
                review: true,
            },
        });
    }
    async findOne(bookingId, userId, role) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                customer: { select: { id: true, fullName: true, email: true, phone: true } },
                package: { include: { destination: true, images: true } },
                travellers: true,
                payments: { orderBy: { createdAt: 'desc' } },
                review: true,
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found.');
        }
        if (role !== client_1.Role.ADMIN && booking.customerId !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this booking.');
        }
        return booking;
    }
    async requestCancellation(bookingId, userId, dto) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: { customer: { select: { email: true } }, package: { select: { title: true } } },
        });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found.');
        if (booking.customerId !== userId) {
            throw new common_1.ForbiddenException('You do not have access to cancel this booking.');
        }
        if (booking.status === client_1.BookingStatus.CANCELLED || booking.status === client_1.BookingStatus.COMPLETED) {
            throw new common_1.BadRequestException(`Booking cannot be cancelled in ${booking.status} state.`);
        }
        if (booking.status === client_1.BookingStatus.PENDING && booking.paymentStatus === client_1.PaymentStatus.PENDING) {
            const cancelled = await this.prisma.$transaction(async (tx) => {
                if (booking.availabilityId) {
                    await tx.$executeRaw `
            UPDATE "PackageAvailability"
            SET "bookedCount" = GREATEST(0, "bookedCount" - ${booking.travellerCount}),
                "updatedAt" = NOW()
            WHERE "id" = ${booking.availabilityId}
          `;
                }
                return tx.booking.update({
                    where: { id: bookingId },
                    data: {
                        status: client_1.BookingStatus.CANCELLED,
                        cancellationRequested: true,
                        cancellationReason: dto.reason?.trim() || 'Cancelled by customer',
                    },
                });
            });
            await this.notificationsService.notifyUser({
                userId,
                email: booking.customer.email,
                title: `Booking Cancelled (${booking.bookingReference})`,
                message: `Your booking for ${booking.package.title} has been cancelled.`,
                type: client_1.NotificationType.BOOKING,
            });
            return cancelled;
        }
        const updated = await this.prisma.booking.update({
            where: { id: bookingId },
            data: {
                cancellationRequested: true,
                cancellationReason: dto.reason?.trim() || 'Cancellation requested by customer',
            },
        });
        await this.notificationsService.notifyUser({
            userId,
            email: booking.customer.email,
            title: `Cancellation Requested (${booking.bookingReference})`,
            message: `Your cancellation request for ${booking.package.title} has been submitted for administrator review.`,
            type: client_1.NotificationType.BOOKING,
        });
        return updated;
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map