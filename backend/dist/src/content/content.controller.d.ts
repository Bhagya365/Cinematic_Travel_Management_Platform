import { ContentService } from './content.service';
export declare class ContentController {
    private readonly contentService;
    constructor(contentService: ContentService);
    getAll(): Promise<any>;
    getOne(key: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        key: string;
        content: import("@prisma/client/runtime/library").JsonValue;
    }>;
}
