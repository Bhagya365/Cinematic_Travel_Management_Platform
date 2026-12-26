import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash } from 'crypto';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInquiryDto, UpdateInquiryDto } from './dto/inquiries.dto';

@Injectable()
export class InquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateInquiryDto, ip?: string) {
    const email = dto.email.trim().toLowerCase();
    const message = dto.message.trim();
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const duplicate = await this.prisma.inquiry.findFirst({
      where: {
        email,
        message,
        createdAt: { gte: tenMinutesAgo },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        'Your inquiry has already been received. Please wait before submitting again.',
      );
    }

    const ipHash = ip ? createHash('sha256').update(ip).digest('hex').slice(0, 16) : null;

    const inquiry = await this.prisma.inquiry.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        phone: dto.phone?.trim() || null,
        preferredDestination: dto.preferredDestination?.trim() || null,
        message,
        ipHash,
      },
    });

    await this.notificationsService.sendEmail({
      to: email,
      subject: 'Cinematic Travels — Inquiry Received',
      text: `Dear ${inquiry.fullName}, thank you for contacting Cinematic Travels. Our travel specialists will respond within 24 hours.`,
      html: `<div style="font-family:Arial,sans-serif;background:#050B18;color:#FFFFFF;padding:24px;border-radius:12px;">
        <h2 style="color:#6CA6D9;margin:0 0 12px;">Thank You for Reaching Out</h2>
        <p style="color:#B8C2D1;line-height:1.6;">Dear ${inquiry.fullName}, we have received your travel inquiry and our specialists will get back to you within 24 hours.</p>
      </div>`,
    });

    return {
      id: inquiry.id,
      message: 'Thank you! Your inquiry has been received.',
    };
  }

  async findAllAdmin() {
    return this.prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateAdmin(id: string, dto: UpdateInquiryDto) {
    const existing = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Inquiry not found.');

    return this.prisma.inquiry.update({
      where: { id },
      data: {
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.adminNotes !== undefined ? { adminNotes: dto.adminNotes.trim() } : {}),
      },
    });
  }
}
