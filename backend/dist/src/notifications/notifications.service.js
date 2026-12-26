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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("@prisma/client");
const nodemailer = require("nodemailer");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    prisma;
    configService;
    logger = new common_1.Logger(NotificationsService_1.name);
    transporter = null;
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        const host = this.configService.get('SMTP_HOST');
        const user = this.configService.get('SMTP_USER');
        const pass = this.configService.get('SMTP_PASS');
        if (host && user && pass) {
            this.transporter = nodemailer.createTransport({
                host,
                port: Number(this.configService.get('SMTP_PORT') || 587),
                secure: this.configService.get('SMTP_SECURE') === 'true',
                auth: { user, pass },
            });
        }
    }
    async createInAppNotification(params) {
        return this.prisma.notification.create({
            data: {
                userId: params.userId,
                title: params.title,
                message: params.message,
                type: params.type ?? client_1.NotificationType.SYSTEM,
                link: params.link,
            },
        });
    }
    async sendEmail(params) {
        if (!this.transporter) {
            this.logger.log(`[SMTP not configured] Email skipped -> To: ${params.to} | Subject: ${params.subject}`);
            return { delivered: false, reason: 'SMTP not configured' };
        }
        const from = this.configService.get('SMTP_FROM') || 'Cinematic Travels <noreply@cinematictravels.com>';
        try {
            await this.transporter.sendMail({
                from,
                to: params.to,
                subject: params.subject,
                text: params.text,
                html: params.html,
            });
            return { delivered: true };
        }
        catch (error) {
            this.logger.error(`Failed to send email to ${params.to}`, error);
            return { delivered: false, reason: 'SMTP delivery failed' };
        }
    }
    async notifyUser(params) {
        const notification = await this.createInAppNotification({
            userId: params.userId,
            title: params.title,
            message: params.message,
            type: params.type,
            link: params.link,
        });
        await this.sendEmail({
            to: params.email,
            subject: `Cinematic Travels — ${params.title}`,
            text: params.message,
            html: params.emailHtml ||
                `<div style="font-family:Arial,sans-serif;background:#050B18;color:#FFFFFF;padding:24px;border-radius:12px;">
          <h2 style="color:#6CA6D9;margin:0 0 12px;">${params.title}</h2>
          <p style="color:#B8C2D1;line-height:1.6;">${params.message}</p>
        </div>`,
        });
        return notification;
    }
    async getUserNotifications(userId) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 30,
        });
    }
    async markAsRead(userId, notificationId) {
        return this.prisma.notification.updateMany({
            where: { id: notificationId, userId },
            data: { isRead: true },
        });
    }
    async markAllAsRead(userId) {
        return this.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map