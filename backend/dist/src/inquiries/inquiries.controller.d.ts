import { CreateInquiryDto } from './dto/inquiries.dto';
import { InquiriesService } from './inquiries.service';
export declare class InquiriesController {
    private readonly inquiriesService;
    constructor(inquiriesService: InquiriesService);
    create(dto: CreateInquiryDto, ip: string): Promise<{
        id: string;
        message: string;
    }>;
}
