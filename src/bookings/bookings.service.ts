import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, NotificationType, PaymentStatus, Role } from '@prisma/client';
import { randomBytes } from 'crypto';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CancelBookingDto, CreateBookingDto } from './dto/bookings.dto';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private generateReference(): string {
    const year = new Date().getUTCFullYear();
    const rand = randomBytes(3).toString('hex').toUpperCase();
    return `CT-${year}-${rand}`;
  }

  async createBooking(customerId: string, dto: CreateBookingDto) {
    if (dto.travellers.length !== dto.travellerCount) {
      throw new BadRequestException(
        'Number of traveller details must match travellerCount.',
      );
    }

    const travelDate = new Date(dto.travelDate);
    if (Number.isNaN(travelDate.getTime())) {
      throw new BadRequestException('Invalid travel date.');
    }

    const booking = await this.prisma.$transaction(async (tx) => {
      const pkg = await tx.package.findUnique({
        where: { id: dto.packageId },
        include: { destination: true },
      });

      if (!pkg || !pkg.isPublished || !pkg.isAvailable) {
        throw new BadRequestException('Selected travel package is not currently available.');
      }

      if (dto.travellerCount > pkg.maxTravellers) {
        throw new BadRequestException(
          `Maximum allowed travellers for this package is ${pkg.maxTravellers}.`,
        );
      }

      const duplicate = await tx.booking.findFirst({
        where: {
          customerId,
          packageId: pkg.id,
          travelDate,
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        },
      });
      if (duplicate) {
        throw new ConflictException(
          'You already have an active booking for this package and travel date.',
        );
      }

      const availability = await tx.packageAvailability.findUnique({
        where: {
          packageId_travelDate: {
            packageId: pkg.id,
            travelDate,
          },
        },
      });

      let availabilityId: string | null = null;
      if (availability) {
        if (!availability.isAvailable) {
          throw new BadRequestException('Selected travel date is closed.');
        }

        // Atomic capacity reservation check to prevent race conditions / overbooking
        const updated = await tx.$executeRaw`
          UPDATE "PackageAvailability"
          SET "bookedCount" = "bookedCount" + ${dto.travellerCount},
              "updatedAt" = NOW()
          WHERE "id" = ${availability.id}
            AND "isAvailable" = true
            AND ("bookedCount" + ${dto.travellerCount}) <= "totalCapacity"
        `;

        if (updated === 0) {
          throw new BadRequestException(
            'Insufficient capacity remaining for the selected travel date.',
          );
        }
        availabilityId = availability.id;
      }

      const totalAmount = (Number(pkg.price) * dto.travellerCount).toFixed(2);

      return tx.booking.create({
        data: {
          bookingReference: this.generateReference(),
          customerId,
          packageId: pkg.id,
          availabilityId,
          travelDate,
          travellerCount: dto.travellerCount,
          totalAmount,
          status: BookingStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
          notes: dto.notes?.trim() || null,
          travellers: {
            create: dto.travellers.map((t) => ({
              fullName: t.fullName.trim(),
              email: t.email?.trim(),
              phone: t.phone?.trim(),
              age: t.age,
              passportNumber: t.passportNumber?.trim(),
              nationality: t.nationality?.trim(),
              specialRequests: t.specialRequests?.trim(),
            })),
          },
        },
        include: {
          package: { include: { destination: true, images: true } },
          travellers: true,
          customer: { select: { id: true, fullName: true, email: true } },
        },
      });
    });

    await this.notificationsService.notifyUser({
      userId: customerId,
      email: booking.customer.email,
      title: `Booking Created (${booking.bookingReference})`,
      message: `Your reservation for ${booking.package.title} (${booking.travellerCount} travellers) is created and awaiting payment.`,
      type: NotificationType.BOOKING,
      link: `/bookings/${booking.id}`,
    });

    return booking;
  }

  async findMyBookings(customerId: string) {
    return this.prisma.booking.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        package: {
          include: {
            destination: { select: { id: true, name: true, slug: true, country: true } },
            images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
          },
        },
        travellers: true,
        payments: { orderBy: { createdAt: 'desc' } },
        review: true,
      },
    });
  }

  async findOne(bookingId: string, userId: string, role: Role) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
        package: { include: { destination: true, images: true } },
        travellers: true,
        payments: { orderBy: { createdAt: 'desc' } },
        review: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found.');
    }

    if (role !== Role.ADMIN && booking.customerId !== userId) {
      throw new ForbiddenException('You do not have access to this booking.');
    }

    return booking;
  }

  async requestCancellation(bookingId: string, userId: string, dto: CancelBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { select: { email: true } }, package: { select: { title: true } } },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.customerId !== userId) {
      throw new ForbiddenException('You do not have access to cancel this booking.');
    }
    if (booking.status === BookingStatus.CANCELLED || booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException(`Booking cannot be cancelled in ${booking.status} state.`);
    }

    if (booking.status === BookingStatus.PENDING && booking.paymentStatus === PaymentStatus.PENDING) {
      // Unpaid pending booking can be cancelled immediately and capacity released
      const cancelled = await this.prisma.$transaction(async (tx) => {
        if (booking.availabilityId) {
          await tx.$executeRaw`
            UPDATE "PackageAvailability"
            SET "bookedCount" = GREATEST(0, "bookedCount" - ${booking.travellerCount}),
                "updatedAt" = NOW()
            WHERE "id" = ${booking.availabilityId}
          `;
        }
        return tx.booking.update({
          where: { id: bookingId },
          data: {
            status: BookingStatus.CANCELLED,
            cancellationRequested: true,
            cancellationReason: dto.reason?.trim() || 'Cancelled by customer',
          },
        });
      });

      await this.notificationsService.notifyUser({
        userId,
        email: booking.customer.email,
        title: `Booking Cancelled (${booking.bookingReference})`,
        message: `Your booking for ${booking.package.title} has been cancelled.`,
        type: NotificationType.BOOKING,
      });

      return cancelled;
    }

    // Confirmed/paid booking records cancellation request for admin review
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        cancellationRequested: true,
        cancellationReason: dto.reason?.trim() || 'Cancellation requested by customer',
      },
    });

    await this.notificationsService.notifyUser({
      userId,
      email: booking.customer.email,
      title: `Cancellation Requested (${booking.bookingReference})`,
      message: `Your cancellation request for ${booking.package.title} has been submitted for administrator review.`,
      type: NotificationType.BOOKING,
    });

    return updated;
  }
}
