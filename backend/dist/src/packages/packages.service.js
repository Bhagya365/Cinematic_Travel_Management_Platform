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
exports.PackagesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}
let PackagesService = class PackagesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findPublic(query) {
        const page = query.page ?? 1;
        const limit = Math.min(query.limit ?? 12, 50);
        const skip = (page - 1) * limit;
        const where = {
            isPublished: true,
        };
        if (query.destinationId) {
            where.destinationId = query.destinationId;
        }
        if (query.destinationSlug) {
            where.destination = { slug: query.destinationSlug };
        }
        if (query.featured !== undefined) {
            where.isFeatured = query.featured;
        }
        if (query.minPrice !== undefined || query.maxPrice !== undefined) {
            where.price = {
                ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
            };
        }
        if (query.minDays !== undefined || query.maxDays !== undefined) {
            where.durationDays = {
                ...(query.minDays !== undefined ? { gte: query.minDays } : {}),
                ...(query.maxDays !== undefined ? { lte: query.maxDays } : {}),
            };
        }
        if (query.search?.trim()) {
            const term = query.search.trim();
            where.OR = [
                { title: { contains: term, mode: 'insensitive' } },
                { shortDescription: { contains: term, mode: 'insensitive' } },
                { destination: { name: { contains: term, mode: 'insensitive' } } },
                { destination: { country: { contains: term, mode: 'insensitive' } } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.package.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
                include: {
                    destination: { select: { id: true, name: true, slug: true, country: true } },
                    images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
                    availabilities: {
                        where: { isAvailable: true, travelDate: { gte: new Date() } },
                        orderBy: { travelDate: 'asc' },
                        take: 10,
                    },
                },
            }),
            this.prisma.package.count({ where }),
        ]);
        return {
            items,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findAllAdmin() {
        return this.prisma.package.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                destination: { select: { id: true, name: true, slug: true, country: true } },
                images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
                availabilities: { orderBy: { travelDate: 'asc' } },
                _count: { select: { bookings: true } },
            },
        });
    }
    async findOne(idOrSlug) {
        const pkg = await this.prisma.package.findFirst({
            where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
            include: {
                destination: true,
                images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
                availabilities: {
                    orderBy: { travelDate: 'asc' },
                },
                reviews: {
                    where: { status: client_1.ReviewStatus.APPROVED },
                    include: {
                        customer: { select: { id: true, fullName: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!pkg) {
            throw new common_1.NotFoundException('Travel package not found.');
        }
        return pkg;
    }
    async create(dto) {
        const destination = await this.prisma.destination.findUnique({
            where: { id: dto.destinationId },
        });
        if (!destination) {
            throw new common_1.NotFoundException('Destination not found.');
        }
        const slug = dto.slug ? slugify(dto.slug) : slugify(dto.title);
        const existing = await this.prisma.package.findUnique({ where: { slug } });
        if (existing) {
            throw new common_1.ConflictException('A package with this slug already exists.');
        }
        return this.prisma.package.create({
            data: {
                destinationId: dto.destinationId,
                title: dto.title.trim(),
                slug,
                shortDescription: dto.shortDescription.trim(),
                fullDescription: dto.fullDescription.trim(),
                price: dto.price.toFixed(2),
                durationDays: dto.durationDays,
                durationNights: dto.durationNights,
                durationLabel: dto.durationLabel.trim(),
                includedServices: dto.includedServices ?? [],
                excludedServices: dto.excludedServices ?? [],
                maxTravellers: dto.maxTravellers ?? 12,
                isAvailable: dto.isAvailable ?? true,
                isPublished: dto.isPublished ?? true,
                isFeatured: dto.isFeatured ?? false,
                ...(dto.imageUrls?.length
                    ? {
                        images: {
                            create: dto.imageUrls.map((url, index) => ({
                                url,
                                altText: dto.title.trim(),
                                isPrimary: index === 0,
                                sortOrder: index,
                            })),
                        },
                    }
                    : {}),
                ...(dto.travelDates?.length
                    ? {
                        availabilities: {
                            create: dto.travelDates.map((d) => ({
                                travelDate: new Date(d),
                                totalCapacity: dto.maxTravellers ?? 12,
                                bookedCount: 0,
                                isAvailable: true,
                            })),
                        },
                    }
                    : {}),
            },
            include: {
                destination: true,
                images: true,
                availabilities: true,
            },
        });
    }
    async update(id, dto) {
        const existing = await this.prisma.package.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Package not found.');
        return this.prisma.package.update({
            where: { id },
            data: {
                ...(dto.destinationId !== undefined ? { destinationId: dto.destinationId } : {}),
                ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
                ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
                ...(dto.shortDescription !== undefined
                    ? { shortDescription: dto.shortDescription.trim() }
                    : {}),
                ...(dto.fullDescription !== undefined
                    ? { fullDescription: dto.fullDescription.trim() }
                    : {}),
                ...(dto.price !== undefined ? { price: dto.price.toFixed(2) } : {}),
                ...(dto.durationDays !== undefined ? { durationDays: dto.durationDays } : {}),
                ...(dto.durationNights !== undefined ? { durationNights: dto.durationNights } : {}),
                ...(dto.durationLabel !== undefined ? { durationLabel: dto.durationLabel.trim() } : {}),
                ...(dto.includedServices !== undefined ? { includedServices: dto.includedServices } : {}),
                ...(dto.excludedServices !== undefined ? { excludedServices: dto.excludedServices } : {}),
                ...(dto.maxTravellers !== undefined ? { maxTravellers: dto.maxTravellers } : {}),
                ...(dto.isAvailable !== undefined ? { isAvailable: dto.isAvailable } : {}),
                ...(dto.isPublished !== undefined ? { isPublished: dto.isPublished } : {}),
                ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
            },
            include: {
                destination: true,
                images: { orderBy: { sortOrder: 'asc' } },
                availabilities: { orderBy: { travelDate: 'asc' } },
            },
        });
    }
    async remove(id) {
        const existing = await this.prisma.package.findUnique({
            where: { id },
            include: { _count: { select: { bookings: true } } },
        });
        if (!existing)
            throw new common_1.NotFoundException('Package not found.');
        if (existing._count.bookings > 0) {
            const unpublished = await this.prisma.package.update({
                where: { id },
                data: { isPublished: false, isAvailable: false },
            });
            return {
                message: 'Package has existing bookings and was unpublished instead of deleted.',
                package: unpublished,
            };
        }
        await this.prisma.package.delete({ where: { id } });
        return { message: 'Package deleted successfully.' };
    }
    async addImage(packageId, dto) {
        const pkg = await this.prisma.package.findUnique({ where: { id: packageId } });
        if (!pkg)
            throw new common_1.NotFoundException('Package not found.');
        if (dto.isPrimary) {
            await this.prisma.packageImage.updateMany({
                where: { packageId },
                data: { isPrimary: false },
            });
        }
        const count = await this.prisma.packageImage.count({ where: { packageId } });
        return this.prisma.packageImage.create({
            data: {
                packageId,
                url: dto.url,
                altText: dto.altText || pkg.title,
                isPrimary: dto.isPrimary ?? count === 0,
                sortOrder: count,
            },
        });
    }
    async removeImage(packageId, imageId) {
        await this.prisma.packageImage.deleteMany({
            where: { id: imageId, packageId },
        });
        return { message: 'Image removed.' };
    }
    async upsertAvailability(packageId, dto) {
        const pkg = await this.prisma.package.findUnique({ where: { id: packageId } });
        if (!pkg)
            throw new common_1.NotFoundException('Package not found.');
        const travelDate = new Date(dto.travelDate);
        return this.prisma.packageAvailability.upsert({
            where: {
                packageId_travelDate: { packageId, travelDate },
            },
            update: {
                totalCapacity: dto.totalCapacity,
                isAvailable: dto.isAvailable ?? true,
            },
            create: {
                packageId,
                travelDate,
                totalCapacity: dto.totalCapacity,
                bookedCount: 0,
                isAvailable: dto.isAvailable ?? true,
            },
        });
    }
};
exports.PackagesService = PackagesService;
exports.PackagesService = PackagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PackagesService);
//# sourceMappingURL=packages.service.js.map