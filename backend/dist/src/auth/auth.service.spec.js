"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const argon2 = require("argon2");
const auth_service_1 = require("./auth.service");
describe('AuthService', () => {
    const mockRes = {
        cookie: jest.fn(),
        clearCookie: jest.fn(),
    };
    const mockJwt = {
        signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
    };
    const mockConfig = {
        get: jest.fn((key) => (key === 'COOKIE_NAME' ? 'ct_auth_token' : 'development')),
    };
    const mockNotifications = {
        notifyUser: jest.fn().mockResolvedValue(undefined),
    };
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('rejects duplicate registration emails', async () => {
        const prisma = {
            user: {
                findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }),
            },
        };
        const service = new auth_service_1.AuthService(prisma, mockJwt, mockConfig, mockNotifications);
        await expect(service.register({
            fullName: 'Test User',
            email: 'test@example.com',
            password: 'Password123!',
            confirmPassword: 'Password123!',
        }, mockRes)).rejects.toThrow(common_1.ConflictException);
    });
    it('rejects login when account is disabled', async () => {
        const hash = await argon2.hash('Password123!');
        const prisma = {
            user: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'u1',
                    email: 'test@example.com',
                    passwordHash: hash,
                    role: client_1.Role.CUSTOMER,
                    isActive: false,
                }),
            },
        };
        const service = new auth_service_1.AuthService(prisma, mockJwt, mockConfig, mockNotifications);
        await expect(service.login({ email: 'test@example.com', password: 'Password123!' }, mockRes)).rejects.toThrow(common_1.UnauthorizedException);
    });
});
//# sourceMappingURL=auth.service.spec.js.map