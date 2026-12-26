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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(customerId, dto) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: dto.bookingId },
            include: { review: true },
        });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found.');
        if (booking.customerId !== customerId) {
            throw new common_1.ForbiddenException('You can only review your own bookings.');
        }
        if (booking.status !== client_1.BookingStatus.COMPLETED) {
            throw new common_1.BadRequestException('Reviews can only be submitted for completed bookings.');
        }
        if (booking.review) {
            throw new common_1.ConflictException('A review has already been submitted for this booking.');
        }
        return this.prisma.review.create({
            data: {
                customerId,
                packageId: booking.packageId,
                bookingId: booking.id,
                rating: dto.rating,
                comment: dto.comment.trim(),
                status: client_1.ReviewStatus.PENDING,
            },
            include: {
                package: { select: { id: true, title: true } },
            },
        });
    }
    async findPublic(packageId) {
        return this.prisma.review.findMany({
            where: {
                status: client_1.ReviewStatus.APPROVED,
                ...(packageId ? { packageId } : {}),
            },
            orderBy: { createdAt: 'desc' },
            include: {
                customer: { select: { id: true, fullName: true } },
                package: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        destination: { select: { name: true, country: true } },
                    },
                },
            },
        });
    }
    async findAllAdmin() {
        return this.prisma.review.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                customer: { select: { id: true, fullName: true, email: true } },
                package: { select: { id: true, title: true } },
                booking: { select: { id: true, bookingReference: true } },
            },
        });
    }
    async moderate(id, dto) {
        const existing = await this.prisma.review.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Review not found.');
        return this.prisma.review.update({
            where: { id },
            data: {
                status: dto.status,
                ...(dto.adminReply !== undefined ? { adminReply: dto.adminReply.trim() } : {}),
            },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map