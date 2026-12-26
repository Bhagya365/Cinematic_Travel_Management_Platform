import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockRes = {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  } as never;

  const mockJwt = {
    signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
  };

  const mockConfig = {
    get: jest.fn((key: string) => (key === 'COOKIE_NAME' ? 'ct_auth_token' : 'development')),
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
    const service = new AuthService(
      prisma as never,
      mockJwt as never,
      mockConfig as never,
      mockNotifications as never,
    );

    await expect(
      service.register(
        {
          fullName: 'Test User',
          email: 'test@example.com',
          password: 'Password123!',
          confirmPassword: 'Password123!',
        },
        mockRes,
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects login when account is disabled', async () => {
    const hash = await argon2.hash('Password123!');
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u1',
          email: 'test@example.com',
          passwordHash: hash,
          role: Role.CUSTOMER,
          isActive: false,
        }),
      },
    };
    const service = new AuthService(
      prisma as never,
      mockJwt as never,
      mockConfig as never,
      mockNotifications as never,
    );

    await expect(
      service.login({ email: 'test@example.com', password: 'Password123!' }, mockRes),
    ).rejects.toThrow(UnauthorizedException);
  });
});
