export declare class CreatePackageDto {
    destinationId: string;
    title: string;
    slug?: string;
    shortDescription: string;
    fullDescription: string;
    price: number;
    durationDays: number;
    durationNights: number;
    durationLabel: string;
    includedServices?: string[];
    excludedServices?: string[];
    maxTravellers?: number;
    isAvailable?: boolean;
    isPublished?: boolean;
    isFeatured?: boolean;
    imageUrls?: string[];
    travelDates?: string[];
}
declare const UpdatePackageDto_base: import("@nestjs/common").Type<Partial<CreatePackageDto>>;
export declare class UpdatePackageDto extends UpdatePackageDto_base {
}
export declare class PackageQueryDto {
    search?: string;
    destinationId?: string;
    destinationSlug?: string;
    minPrice?: number;
    maxPrice?: number;
    minDays?: number;
    maxDays?: number;
    featured?: boolean;
    page?: number;
    limit?: number;
}
export declare class AddPackageImageDto {
    url: string;
    altText?: string;
    isPrimary?: boolean;
}
export declare class CreateAvailabilityDto {
    travelDate: string;
    totalCapacity: number;
    isAvailable?: boolean;
}
export {};
