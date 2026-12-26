import { DestinationsService } from './destinations.service';
import { CreateDestinationDto, DestinationQueryDto, UpdateDestinationDto } from './dto/destinations.dto';
export declare class DestinationsController {
    private readonly destinationsService;
    constructor(destinationsService: DestinationsService);
    findPublic(query: DestinationQueryDto): Promise<any>;
    findAllAdmin(): Promise<({
        _count: {
            packages: number;
        };
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        packages: ({
            images: {
                id: string;
                createdAt: Date;
                sortOrder: number;
                packageId: string;
                url: string;
                altText: string | null;
                isPrimary: boolean;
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
    } & {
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
    }>;
    uploadImage(file: Express.Multer.File): {
        url: string;
        filename: string;
    };
    create(dto: CreateDestinationDto): Promise<{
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
    }>;
    update(id: string, dto: UpdateDestinationDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
        message: string;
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
    } | {
        message: string;
        destination?: undefined;
    }>;
}
