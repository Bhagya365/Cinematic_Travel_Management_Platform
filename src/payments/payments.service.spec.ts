import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { BookingStatus, PaymentProvider, PaymentStatus } from '@prisma/client';
import { PaymentsService } from './payments.service';

describe('PaymentsService', () => {
  const mockNotifications = {
    notifyUser: jest.fn().mockResolvedValue(undefined),
  };

  const mockConfig = {
    get: jest.fn((key: string) => {
      if (key === 'PAYHERE_MERCHANT_ID') return '123456';
      if (key === 'PAYHERE_MERCHANT_SECRET') return 'secret';
      if (key === 'FRONTEND_URL') return 'http://localhost:3000';
      return '';
    }),
  };

  it('prevents non-owner customer from initiating checkout', async () => {
    const prisma = {
      booking: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'b1',
          customerId: 'owner-1',
          status: BookingStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
        }),
      },
    };

    const service = new PaymentsService(
      prisma as never,
      mockConfig as never,
      mockNotifications as never,
    );

    await expect(
      service.createCheckout('intruder-2', { bookingId: 'b1', provider: PaymentProvider.STRIPE }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('creates PENDING payment record without faking SUCCESS when Stripe credentials are absent', async () => {
    const prisma = {
      booking: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'b1',
          bookingReference: 'CT-2026-01',
          customerId: 'cust-1',
          totalAmount: '1500.00',
          travellerCount: 1,
          status: BookingStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
          package: { title: 'Bali Escape', price: '1500.00' },
          customer: { id: 'cust-1', fullName: 'Aarav', email: 'a@test.com' },
        }),
      },
      payment: {
        create: jest.fn().mockImplementation(async ({ data }) => ({ id: 'pay-1', ...data })),
      },
    };

    const service = new PaymentsService(
      prisma as never,
      mockConfig as never,
      mockNotifications as never,
    );

    const result = await service.createCheckout('cust-1', {
      bookingId: 'b1',
      provider: PaymentProvider.STRIPE,
    });

    expect(result.configured).toBe(false);
    expect(result.payment.status).toBe(PaymentStatus.PENDING);
  });

  it('rejects PayHere webhook with invalid signature', async () => {
    const prisma = {
      payment: { findUnique: jest.fn() },
    };

    const service = new PaymentsService(
      prisma as never,
      mockConfig as never,
      mockNotifications as never,
    );

    await expect(
      service.handlePayHereWebhook({
        order_id: 'PAY-1',
        payhere_amount: '100.00',
        payhere_currency: 'USD',
        status_code: '2',
        md5sig: 'INVALID_SIG',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
