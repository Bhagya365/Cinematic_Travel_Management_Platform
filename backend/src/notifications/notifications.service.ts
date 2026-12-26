import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationType } from '@prisma/client';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const host = this.configService.get<string>('SMTP_HOST');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.configService.get<string>('SMTP_PORT') || 587),
        secure: this.configService.get<string>('SMTP_SECURE') === 'true',
        auth: { user, pass },
      });
    }
  }

  async createInAppNotification(params: {
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    link?: string;
  }) {
    return this.prisma.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        message: params.message,
        type: params.type ?? NotificationType.SYSTEM,
        link: params.link,
      },
    });
  }

  async sendEmail(params: { to: string; subject: string; html: string; text?: string }) {
    if (!this.transporter) {
      this.logger.log(
        `[SMTP not configured] Email skipped -> To: ${params.to} | Subject: ${params.subject}`,
      );
      return { delivered: false, reason: 'SMTP not configured' };
    }

    const from =
      this.configService.get<string>('SMTP_FROM') || 'Cinematic Travels <noreply@cinematictravels.com>';

    try {
      await this.transporter.sendMail({
        from,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return { delivered: true };
    } catch (error) {
      this.logger.error(`Failed to send email to ${params.to}`, error as Error);
      return { delivered: false, reason: 'SMTP delivery failed' };
    }
  }

  async notifyUser(params: {
    userId: string;
    email: string;
    title: string;
    message: string;
    type: NotificationType;
    link?: string;
    emailHtml?: string;
  }) {
    const notification = await this.createInAppNotification({
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      link: params.link,
    });

    await this.sendEmail({
      to: params.email,
      subject: `Cinematic Travels — ${params.title}`,
      text: params.message,
      html:
        params.emailHtml ||
        `<div style="font-family:Arial,sans-serif;background:#050B18;color:#FFFFFF;padding:24px;border-radius:12px;">
          <h2 style="color:#6CA6D9;margin:0 0 12px;">${params.title}</h2>
          <p style="color:#B8C2D1;line-height:1.6;">${params.message}</p>
        </div>`,
    });

    return notification;
  }

  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async markAsRead(userId: string, notificationId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}
