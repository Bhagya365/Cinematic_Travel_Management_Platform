import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getMyNotifications(userId: string): Promise<{
        id: string;
        createdAt: Date;
        link: string | null;
        title: string;
        message: string;
        type: import(".prisma/client").$Enums.NotificationType;
        isRead: boolean;
        userId: string;
    }[]>;
    markAsRead(userId: string, id: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
