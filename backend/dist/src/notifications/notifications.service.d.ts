import { ConfigService } from '@nestjs/config';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
export declare class NotificationsService {
    private readonly prisma;
    private readonly configService;
    private readonly logger;
    private transporter;
    constructor(prisma: PrismaService, configService: ConfigService);
    createInAppNotification(params: {
        userId: string;
        title: string;
        message: string;
        type?: NotificationType;
        link?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        link: string | null;
        title: string;
        message: string;
        type: import(".prisma/client").$Enums.NotificationType;
        isRead: boolean;
        userId: string;
    }>;
    sendEmail(params: {
        to: string;
        subject: string;
        html: string;
        text?: string;
    }): Promise<{
        delivered: boolean;
        reason: string;
    } | {
        delivered: boolean;
        reason?: undefined;
    }>;
    notifyUser(params: {
        userId: string;
        email: string;
        title: string;
        message: string;
        type: NotificationType;
        link?: string;
        emailHtml?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        link: string | null;
        title: string;
        message: string;
        type: import(".prisma/client").$Enums.NotificationType;
        isRead: boolean;
        userId: string;
    }>;
    getUserNotifications(userId: string): Promise<{
        id: string;
        createdAt: Date;
        link: string | null;
        title: string;
        message: string;
        type: import(".prisma/client").$Enums.NotificationType;
        isRead: boolean;
        userId: string;
    }[]>;
    markAsRead(userId: string, notificationId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
