import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, ReviewStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, ModerateReviewDto } from './dto/reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(customerId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: { review: true },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.customerId !== customerId) {
      throw new ForbiddenException('You can only review your own bookings.');
    }
    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException('Reviews can only be submitted for completed bookings.');
    }
    if (booking.review) {
      throw new ConflictException('A review has already been submitted for this booking.');
    }

    return this.prisma.review.create({
      data: {
        customerId,
        packageId: booking.packageId,
        bookingId: booking.id,
        rating: dto.rating,
        comment: dto.comment.trim(),
        status: ReviewStatus.PENDING,
      },
      include: {
        package: { select: { id: true, title: true } },
      },
    });
  }

  async findPublic(packageId?: string) {
    return this.prisma.review.findMany({
      where: {
        status: ReviewStatus.APPROVED,
        ...(packageId ? { packageId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, fullName: true } },
        package: {
          select: {
            id: true,
            title: true,
            slug: true,
            destination: { select: { name: true, country: true } },
          },
        },
      },
    });
  }

  async findAllAdmin() {
    return this.prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, fullName: true, email: true } },
        package: { select: { id: true, title: true } },
        booking: { select: { id: true, bookingReference: true } },
      },
    });
  }

  async moderate(id: string, dto: ModerateReviewDto) {
    const existing = await this.prisma.review.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Review not found.');

    return this.prisma.review.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.adminReply !== undefined ? { adminReply: dto.adminReply.trim() } : {}),
      },
    });
  }
}
