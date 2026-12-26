import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly configService;
    private readonly notificationsService;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService, notificationsService: NotificationsService);
    private setAuthCookie;
    clearAuthCookie(res: Response): void;
    register(dto: RegisterDto, res: Response): Promise<{
        user: {
            id: string;
            email: string;
            fullName: string;
            phone: string | null;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            createdAt: Date;
        };
        accessToken: string;
        message: string;
    }>;
    login(dto: LoginDto, res: Response): Promise<{
        user: {
            id: string;
            fullName: string;
            email: string;
            phone: string | null;
            role: import(".prisma/client").$Enums.Role;
            isActive: true;
            createdAt: Date;
        };
        accessToken: string;
        message: string;
    }>;
    me(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            fullName: string;
            phone: string | null;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            createdAt: Date;
        };
    }>;
}
