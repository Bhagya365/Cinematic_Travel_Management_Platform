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
exports.InquiriesService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let InquiriesService = class InquiriesService {
    prisma;
    notificationsService;
    constructor(prisma, notificationsService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
    }
    async create(dto, ip) {
        const email = dto.email.trim().toLowerCase();
        const message = dto.message.trim();
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        const duplicate = await this.prisma.inquiry.findFirst({
            where: {
                email,
                message,
                createdAt: { gte: tenMinutesAgo },
            },
        });
        if (duplicate) {
            throw new common_1.ConflictException('Your inquiry has already been received. Please wait before submitting again.');
        }
        const ipHash = ip ? (0, crypto_1.createHash)('sha256').update(ip).digest('hex').slice(0, 16) : null;
        const inquiry = await this.prisma.inquiry.create({
            data: {
                fullName: dto.fullName.trim(),
                email,
                phone: dto.phone?.trim() || null,
                preferredDestination: dto.preferredDestination?.trim() || null,
                message,
                ipHash,
            },
        });
        await this.notificationsService.sendEmail({
            to: email,
            subject: 'Cinematic Travels — Inquiry Received',
            text: `Dear ${inquiry.fullName}, thank you for contacting Cinematic Travels. Our travel specialists will respond within 24 hours.`,
            html: `<div style="font-family:Arial,sans-serif;background:#050B18;color:#FFFFFF;padding:24px;border-radius:12px;">
        <h2 style="color:#6CA6D9;margin:0 0 12px;">Thank You for Reaching Out</h2>
        <p style="color:#B8C2D1;line-height:1.6;">Dear ${inquiry.fullName}, we have received your travel inquiry and our specialists will get back to you within 24 hours.</p>
      </div>`,
        });
        return {
            id: inquiry.id,
            message: 'Thank you! Your inquiry has been received.',
        };
    }
    async findAllAdmin() {
        return this.prisma.inquiry.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateAdmin(id, dto) {
        const existing = await this.prisma.inquiry.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Inquiry not found.');
        return this.prisma.inquiry.update({
            where: { id },
            data: {
                ...(dto.status !== undefined ? { status: dto.status } : {}),
                ...(dto.adminNotes !== undefined ? { adminNotes: dto.adminNotes.trim() } : {}),
            },
        });
    }
};
exports.InquiriesService = InquiriesService;
exports.InquiriesService = InquiriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], InquiriesService);
//# sourceMappingURL=inquiries.service.js.map