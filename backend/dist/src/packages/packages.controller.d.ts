import { AddPackageImageDto, CreateAvailabilityDto, CreatePackageDto, PackageQueryDto, UpdatePackageDto } from './dto/packages.dto';
import { PackagesService } from './packages.service';
export declare class PackagesController {
    private readonly packagesService;
    constructor(packagesService: PackagesService);
    findPublic(query: PackageQueryDto): Promise<{
        items: ({
            destination: {
                id: string;
                name: string;
                slug: string;
                country: string;
            };
            images: {
                id: string;
                createdAt: Date;
                sortOrder: number;
                packageId: string;
                url: string;
                altText: string | null;
                isPrimary: boolean;
            }[];
            availabilities: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                isAvailable: boolean;
                packageId: string;
                travelDate: Date;
                totalCapacity: number;
                bookedCount: number;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            destinationId: string;
            title: string;
            shortDescription: string;
            fullDescription: string;
            price: import("@prisma/client/runtime/library").Decimal;
            durationDays: number;
            durationNights: number;
            durationLabel: string;
            includedServices: string[];
            excludedServices: string[];
            maxTravellers: number;
            isAvailable: boolean;
            isPublished: boolean;
            isFeatured: boolean;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findAllAdmin(): Promise<({
        destination: {
            id: string;
            name: string;
            slug: string;
            country: string;
        };
        images: {
            id: string;
            createdAt: Date;
            sortOrder: number;
            packageId: string;
            url: string;
            altText: string | null;
            isPrimary: boolean;
        }[];
        availabilities: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isAvailable: boolean;
            packageId: string;
            travelDate: Date;
            totalCapacity: number;
            bookedCount: number;
        }[];
        _count: {
            bookings: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        destinationId: string;
        title: string;
        shortDescription: string;
        fullDescription: string;
        price: import("@prisma/client/runtime/library").Decimal;
        durationDays: number;
        durationNights: number;
        durationLabel: string;
        includedServices: string[];
        excludedServices: string[];
        maxTravellers: number;
        isAvailable: boolean;
        isPublished: boolean;
        isFeatured: boolean;
    })[]>;
    findOne(id: string): Promise<{
        reviews: ({
            customer: {
                id: string;
                fullName: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            packageId: string;
            customerId: string;
            status: import(".prisma/client").$Enums.ReviewStatus;
            rating: number;
            comment: string;
            adminReply: string | null;
            bookingId: string;
        })[];
        destination: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            country: string;
            description: string;
            locationInfo: string | null;
            mainImage: string;
            additionalImages: string[];
            sortOrder: number;
        };
        images: {
            id: string;
            createdAt: Date;
            sortOrder: number;
            packageId: string;
            url: string;
            altText: string | null;
            isPrimary: boolean;
        }[];
        availabilities: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isAvailable: boolean;
            packageId: string;
            travelDate: Date;
            totalCapacity: number;
            bookedCount: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        destinationId: string;
        title: string;
        shortDescription: string;
        fullDescription: string;
        price: import("@prisma/client/runtime/library").Decimal;
        durationDays: number;
        durationNights: number;
        durationLabel: string;
        includedServices: string[];
        excludedServices: string[];
        maxTravellers: number;
        isAvailable: boolean;
        isPublished: boolean;
        isFeatured: boolean;
    }>;
    uploadImage(file: Express.Multer.File): {
        url: string;
        filename: string;
    };
    create(dto: CreatePackageDto): Promise<{
        destination: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            country: string;
            description: string;
            locationInfo: string | null;
            mainImage: string;
            additionalImages: string[];
            sortOrder: number;
        };
        images: {
            id: string;
            createdAt: Date;
            sortOrder: number;
            packageId: string;
            url: string;
            altText: string | null;
            isPrimary: boolean;
        }[];
        availabilities: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isAvailable: boolean;
            packageId: string;
            travelDate: Date;
            totalCapacity: number;
            bookedCount: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        destinationId: string;
        title: string;
        shortDescription: string;
        fullDescription: string;
        price: import("@prisma/client/runtime/library").Decimal;
        durationDays: number;
        durationNights: number;
        durationLabel: string;
        includedServices: string[];
        excludedServices: string[];
        maxTravellers: number;
        isAvailable: boolean;
        isPublished: boolean;
        isFeatured: boolean;
    }>;
    update(id: string, dto: UpdatePackageDto): Promise<{
        destination: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            country: string;
            description: string;
            locationInfo: string | null;
            mainImage: string;
            additionalImages: string[];
            sortOrder: number;
        };
        images: {
            id: string;
            createdAt: Date;
            sortOrder: number;
            packageId: string;
            url: string;
            altText: string | null;
            isPrimary: boolean;
        }[];
        availabilities: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isAvailable: boolean;
            packageId: string;
            travelDate: Date;
            totalCapacity: number;
            bookedCount: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        destinationId: string;
        title: string;
        shortDescription: string;
        fullDescription: string;
        price: import("@prisma/client/runtime/library").Decimal;
        durationDays: number;
        durationNights: number;
        durationLabel: string;
        includedServices: string[];
        excludedServices: string[];
        maxTravellers: number;
        isAvailable: boolean;
        isPublished: boolean;
        isFeatured: boolean;
    }>;
    remove(id: string): Promise<{
        message: string;
        package: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            destinationId: string;
            title: string;
            shortDescription: string;
            fullDescription: string;
            price: import("@prisma/client/runtime/library").Decimal;
            durationDays: number;
            durationNights: number;
            durationLabel: string;
            includedServices: string[];
            excludedServices: string[];
            maxTravellers: number;
            isAvailable: boolean;
            isPublished: boolean;
            isFeatured: boolean;
        };
    } | {
        message: string;
        package?: undefined;
    }>;
    addImage(id: string, dto: AddPackageImageDto): Promise<{
        id: string;
        createdAt: Date;
        sortOrder: number;
        packageId: string;
        url: string;
        altText: string | null;
        isPrimary: boolean;
    }>;
    removeImage(id: string, imageId: string): Promise<{
        message: string;
    }>;
    upsertAvailability(id: string, dto: CreateAvailabilityDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isAvailable: boolean;
        packageId: string;
        travelDate: Date;
        totalCapacity: number;
        bookedCount: number;
    }>;
}
