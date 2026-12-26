import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { ContentService } from './content.service';

@ApiTags('Website Content')
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all editable website content sections' })
  getAll() {
    return this.contentService.getAllContent();
  }

  @Public()
  @Get(':key')
  @ApiOperation({ summary: 'Get a specific website content block by key' })
  getOne(@Param('key') key: string) {
    return this.contentService.getByKey(key);
  }
}
