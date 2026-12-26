import { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    logout(res: Response): {
        message: string;
    };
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
