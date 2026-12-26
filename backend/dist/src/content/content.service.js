"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentService = void 0;
const common_1 = require("@nestjs/common");
const redis_module_1 = require("../common/redis/redis.module");
const prisma_service_1 = require("../prisma/prisma.service");
let ContentService = class ContentService {
    prisma;
    redis;
    CACHE_KEY = 'public:website_content:all';
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async getAllContent() {
        const cached = await this.redis.get(this.CACHE_KEY);
        if (cached)
            return JSON.parse(cached);
        const rows = await this.prisma.websiteContent.findMany();
        const mapped = {};
        for (const row of rows) {
            mapped[row.key] = row.content;
        }
        await this.redis.set(this.CACHE_KEY, JSON.stringify(mapped), 120);
        return mapped;
    }
    async getByKey(key) {
        const row = await this.prisma.websiteContent.findUnique({ where: { key } });
        if (!row)
            throw new common_1.NotFoundException(`Content block "${key}" not found.`);
        return row;
    }
    async upsertContent(key, title, content) {
        const updated = await this.prisma.websiteContent.upsert({
            where: { key },
            update: {
                ...(title !== undefined ? { title } : {}),
                content: content,
            },
            create: {
                key,
                title: title || key,
                content: content,
            },
        });
        await this.redis.del(this.CACHE_KEY);
        return updated;
    }
};
exports.ContentService = ContentService;
exports.ContentService = ContentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_module_1.RedisService])
], ContentService);
//# sourceMappingURL=content.service.js.map