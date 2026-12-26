import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInquiryDto, UpdateInquiryDto } from './dto/inquiries.dto';
export declare class InquiriesService {
    private readonly prisma;
    private readonly notificationsService;
    constructor(prisma: PrismaService, notificationsService: NotificationsService);
    create(dto: CreateInquiryDto, ip?: string): Promise<{
        id: string;
        message: string;
    }>;
    findAllAdmin(): Promise<{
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
    updateAdmin(id: string, dto: UpdateInquiryDto): Promise<{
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
}
