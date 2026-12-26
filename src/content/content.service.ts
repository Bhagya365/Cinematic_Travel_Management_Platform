import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { RedisService } from '../common/redis/redis.module';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ContentService {
  private readonly CACHE_KEY = 'public:website_content:all';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getAllContent() {
    const cached = await this.redis.get(this.CACHE_KEY);
    if (cached) return JSON.parse(cached);

    const rows = await this.prisma.websiteContent.findMany();
    const mapped: Record<string, unknown> = {};
    for (const row of rows) {
      mapped[row.key] = row.content;
    }

    await this.redis.set(this.CACHE_KEY, JSON.stringify(mapped), 120);
    return mapped;
  }

  async getByKey(key: string) {
    const row = await this.prisma.websiteContent.findUnique({ where: { key } });
    if (!row) throw new NotFoundException(`Content block "${key}" not found.`);
    return row;
  }

  async upsertContent(key: string, title: string | undefined, content: Record<string, unknown>) {
    const updated = await this.prisma.websiteContent.upsert({
      where: { key },
      update: {
        ...(title !== undefined ? { title } : {}),
        content: content as Prisma.InputJsonValue,
      },
      create: {
        key,
        title: title || key,
        content: content as Prisma.InputJsonValue,
      },
    });
    await this.redis.del(this.CACHE_KEY);
    return updated;
  }
}
