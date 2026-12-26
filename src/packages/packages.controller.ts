import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { createImageUploadOptions } from '../common/uploads/upload.config';
import {
  AddPackageImageDto,
  CreateAvailabilityDto,
  CreatePackageDto,
  PackageQueryDto,
  UpdatePackageDto,
} from './dto/packages.dto';
import { PackagesService } from './packages.service';

@ApiTags('Packages')
@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Search and filter published travel packages' })
  findPublic(@Query() query: PackageQueryDto) {
    return this.packagesService.findPublic(query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/all')
  @ApiOperation({ summary: 'List all packages (including unpublished) for admin' })
  findAllAdmin() {
    return this.packagesService.findAllAdmin();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get complete package details, availabilities, and approved reviews' })
  findOne(@Param('id') id: string) {
    return this.packagesService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload package image file (Admin)' })
  @UseInterceptors(FileInterceptor('file', createImageUploadOptions('packages')))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    return {
      url: `/uploads/packages/${file.filename}`,
      filename: file.filename,
    };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Create a new travel package (Admin)' })
  create(@Body() dto: CreatePackageDto) {
    return this.packagesService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Update a travel package (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdatePackageDto) {
    return this.packagesService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete or unpublish a travel package (Admin)' })
  remove(@Param('id') id: string) {
    return this.packagesService.remove(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/images')
  @ApiOperation({ summary: 'Attach an image record to a package (Admin)' })
  addImage(@Param('id') id: string, @Body() dto: AddPackageImageDto) {
    return this.packagesService.addImage(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id/images/:imageId')
  @ApiOperation({ summary: 'Remove an image record from a package (Admin)' })
  removeImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.packagesService.removeImage(id, imageId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/availability')
  @ApiOperation({ summary: 'Create or update travel date availability for a package (Admin)' })
  upsertAvailability(@Param('id') id: string, @Body() dto: CreateAvailabilityDto) {
    return this.packagesService.upsertAvailability(id, dto);
  }
}
