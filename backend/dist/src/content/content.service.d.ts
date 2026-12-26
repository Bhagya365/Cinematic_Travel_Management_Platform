import { Prisma } from '@prisma/client';
import { RedisService } from '../common/redis/redis.module';
import { PrismaService } from '../prisma/prisma.service';
export declare class ContentService {
    private readonly prisma;
    private readonly redis;
    private readonly CACHE_KEY;
    constructor(prisma: PrismaService, redis: RedisService);
    getAllContent(): Promise<any>;
    getByKey(key: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        key: string;
        content: Prisma.JsonValue;
    }>;
    upsertContent(key: string, title: string | undefined, content: Record<string, unknown>): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        key: string;
        content: Prisma.JsonValue;
    }>;
}
