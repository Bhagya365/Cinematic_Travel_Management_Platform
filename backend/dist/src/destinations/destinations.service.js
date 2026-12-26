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
exports.DestinationsService = void 0;
const common_1 = require("@nestjs/common");
const redis_module_1 = require("../common/redis/redis.module");
const prisma_service_1 = require("../prisma/prisma.service");
function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}
let DestinationsService = class DestinationsService {
    prisma;
    redis;
    CACHE_KEY = 'public:destinations:all';
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async findPublic(query) {
        const hasFilter = Boolean(query.search?.trim() || query.country?.trim());
        if (!hasFilter) {
            const cached = await this.redis.get(this.CACHE_KEY);
            if (cached)
                return JSON.parse(cached);
        }
        const where = { isActive: true };
        if (query.country?.trim()) {
            where.country = { contains: query.country.trim(), mode: 'insensitive' };
        }
        if (query.search?.trim()) {
            const term = query.search.trim();
            where.OR = [
                { name: { contains: term, mode: 'insensitive' } },
                { country: { contains: term, mode: 'insensitive' } },
                { description: { contains: term, mode: 'insensitive' } },
            ];
        }
        const items = await this.prisma.destination.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
            include: {
                _count: {
                    select: { packages: { where: { isPublished: true } } },
                },
            },
        });
        if (!hasFilter) {
            await this.redis.set(this.CACHE_KEY, JSON.stringify(items), 120);
        }
        return items;
    }
    async findAllAdmin() {
        return this.prisma.destination.findMany({
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
            include: {
                _count: { select: { packages: true } },
            },
        });
    }
    async findOne(idOrSlug) {
        const destination = await this.prisma.destination.findFirst({
            where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
            include: {
                packages: {
                    where: { isPublished: true },
                    include: {
                        images: { orderBy: { sortOrder: 'asc' } },
                    },
                    orderBy: { price: 'asc' },
                },
            },
        });
        if (!destination) {
            throw new common_1.NotFoundException('Destination not found.');
        }
        return destination;
    }
    async create(dto) {
        const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
        const existing = await this.prisma.destination.findUnique({ where: { slug } });
        if (existing) {
            throw new common_1.ConflictException('A destination with this slug already exists.');
        }
        const created = await this.prisma.destination.create({
            data: {
                name: dto.name.trim(),
                slug,
                country: dto.country.trim(),
                description: dto.description.trim(),
                locationInfo: dto.locationInfo?.trim(),
                mainImage: dto.mainImage.trim(),
                additionalImages: dto.additionalImages ?? [],
                isActive: dto.isActive ?? true,
                sortOrder: dto.sortOrder ?? 0,
            },
        });
        await this.redis.del(this.CACHE_KEY);
        return created;
    }
    async update(id, dto) {
        const existing = await this.prisma.destination.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Destination not found.');
        const updated = await this.prisma.destination.update({
            where: { id },
            data: {
                ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
                ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
                ...(dto.country !== undefined ? { country: dto.country.trim() } : {}),
                ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
                ...(dto.locationInfo !== undefined ? { locationInfo: dto.locationInfo.trim() } : {}),
                ...(dto.mainImage !== undefined ? { mainImage: dto.mainImage.trim() } : {}),
                ...(dto.additionalImages !== undefined ? { additionalImages: dto.additionalImages } : {}),
                ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
                ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
            },
        });
        await this.redis.del(this.CACHE_KEY);
        return updated;
    }
    async remove(id) {
        const existing = await this.prisma.destination.findUnique({
            where: { id },
            include: { _count: { select: { packages: true } } },
        });
        if (!existing)
            throw new common_1.NotFoundException('Destination not found.');
        if (existing._count.packages > 0) {
            const deactivated = await this.prisma.destination.update({
                where: { id },
                data: { isActive: false },
            });
            await this.redis.del(this.CACHE_KEY);
            return {
                message: 'Destination has associated packages and was deactivated instead of deleted.',
                destination: deactivated,
            };
        }
        await this.prisma.destination.delete({ where: { id } });
        await this.redis.del(this.CACHE_KEY);
        return { message: 'Destination deleted successfully.' };
    }
};
exports.DestinationsService = DestinationsService;
exports.DestinationsService = DestinationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_module_1.RedisService])
], DestinationsService);
//# sourceMappingURL=destinations.service.js.map