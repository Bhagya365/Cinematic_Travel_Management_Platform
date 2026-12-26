import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, NotificationType, PaymentStatus, Prisma, Role } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminBookingQueryDto, AdminUpdateBookingDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getDashboardStats() {
    const [
      totalCustomers,
      totalDestinations,
      totalPackages,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      paymentAgg,
      recentInquiries,
      recentBookings,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: Role.CUSTOMER } }),
      this.prisma.destination.count(),
      this.prisma.package.count(),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: BookingStatus.PENDING } }),
      this.prisma.booking.count({ where: { status: BookingStatus.CONFIRMED } }),
      this.prisma.payment.aggregate({
        where: { status: PaymentStatus.SUCCESS },
        _sum: { amount: true },
        _count: { id: true },
      }),
      this.prisma.inquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      this.prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          customer: { select: { id: true, fullName: true, email: true } },
          package: { select: { id: true, title: true } },
        },
      }),
    ]);

    return {
      totalCustomers,
      totalDestinations,
      totalPackages,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      totalSuccessfulPaymentsCount: paymentAgg._count.id,
      totalSuccessfulPaymentsAmount: Number(paymentAgg._sum.amount || 0),
      recentInquiries,
      recentBookings,
    };
  }

  async getBookings(query: AdminBookingQueryDto) {
    const where: Prisma.BookingWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { bookingReference: { contains: term, mode: 'insensitive' } },
        { customer: { fullName: { contains: term, mode: 'insensitive' } } },
        { customer: { email: { contains: term, mode: 'insensitive' } } },
        { package: { title: { contains: term, mode: 'insensitive' } } },
      ];
    }

    return this.prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
        package: { select: { id: true, title: true, slug: true } },
        travellers: true,
        payments: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async updateBookingStatus(id: string, dto: AdminUpdateBookingDto) {
    const existing = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, email: true } },
        package: { select: { title: true } },
      },
    });

    if (!existing) throw new NotFoundException('Booking not found.');

    if (
      existing.status === BookingStatus.CANCELLED &&
      dto.status !== BookingStatus.CANCELLED
    ) {
      throw new BadRequestException('Cannot reactivate an already cancelled booking.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (
        dto.status === BookingStatus.CANCELLED &&
        existing.status !== BookingStatus.CANCELLED &&
        existing.availabilityId
      ) {
        await tx.$executeRaw`
          UPDATE "PackageAvailability"
          SET "bookedCount" = GREATEST(0, "bookedCount" - ${existing.travellerCount}),
              "updatedAt" = NOW()
          WHERE "id" = ${existing.availabilityId}
        `;
      }

      return tx.booking.update({
        where: { id },
        data: {
          status: dto.status,
          ...(dto.notes !== undefined ? { notes: dto.notes.trim() } : {}),
        },
        include: {
          customer: { select: { id: true, fullName: true, email: true } },
          package: { select: { id: true, title: true } },
        },
      });
    });

    await this.notificationsService.notifyUser({
      userId: existing.customerId,
      email: existing.customer.email,
      title: `Booking Status Updated (${existing.bookingReference})`,
      message: `Your booking for ${existing.package.title} is now ${dto.status}.`,
      type: NotificationType.BOOKING,
      link: `/profile`,
    });

    return updated;
  }

  async getUsers() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { bookings: true, payments: true, reviews: true },
        },
      },
    });
  }

  async updateUserStatus(id: string, isActive: boolean, adminId: string) {
    if (id === adminId && !isActive) {
      throw new BadRequestException('Administrators cannot disable their own account.');
    }

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found.');

    return this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });
  }

  async getPayments() {
    return this.prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, fullName: true, email: true } },
        booking: {
          select: {
            id: true,
            bookingReference: true,
            package: { select: { title: true } },
          },
        },
      },
    });
  }
}
