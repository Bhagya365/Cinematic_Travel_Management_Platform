export declare class CreateDestinationDto {
    name: string;
    slug?: string;
    country: string;
    description: string;
    locationInfo?: string;
    mainImage: string;
    additionalImages?: string[];
    isActive?: boolean;
    sortOrder?: number;
}
declare const UpdateDestinationDto_base: import("@nestjs/common").Type<Partial<CreateDestinationDto>>;
export declare class UpdateDestinationDto extends UpdateDestinationDto_base {
}
export declare class DestinationQueryDto {
    search?: string;
    country?: string;
}
export {};
