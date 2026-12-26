import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ContentService } from '../content/content.service';
import { UpdateInquiryDto } from '../inquiries/dto/inquiries.dto';
import { InquiriesService } from '../inquiries/inquiries.service';
import { ModerateReviewDto } from '../reviews/dto/reviews.dto';
import { ReviewsService } from '../reviews/reviews.service';
import { AdminService } from './admin.service';
import {
  AdminBookingQueryDto,
  AdminUpdateBookingDto,
  AdminUpdateContentDto,
  AdminUpdateUserStatusDto,
} from './dto/admin.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly inquiriesService: InquiriesService,
    private readonly reviewsService: ReviewsService,
    private readonly contentService: ContentService,
  ) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get aggregated admin dashboard statistics' })
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('bookings')
  @ApiOperation({ summary: 'List all bookings with optional status/search filters' })
  getBookings(@Query() query: AdminBookingQueryDto) {
    return this.adminService.getBookings(query);
  }

  @Patch('bookings/:id')
  @ApiOperation({ summary: 'Update booking status (confirm, complete, cancel)' })
  updateBooking(@Param('id') id: string, @Body() dto: AdminUpdateBookingDto) {
    return this.adminService.updateBookingStatus(id, dto);
  }

  @Get('users')
  @ApiOperation({ summary: 'List registered customers and admins' })
  getUsers() {
    return this.adminService.getUsers();
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Activate or deactivate a user account' })
  updateUserStatus(
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserStatusDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.adminService.updateUserStatus(id, dto.isActive, adminId);
  }

  @Get('payments')
  @ApiOperation({ summary: 'List all payment transactions' })
  getPayments() {
    return this.adminService.getPayments();
  }

  @Get('inquiries')
  @ApiOperation({ summary: 'List all customer inquiries' })
  getInquiries() {
    return this.inquiriesService.findAllAdmin();
  }

  @Patch('inquiries/:id')
  @ApiOperation({ summary: 'Update inquiry status or notes' })
  updateInquiry(@Param('id') id: string, @Body() dto: UpdateInquiryDto) {
    return this.inquiriesService.updateAdmin(id, dto);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'List all customer reviews for moderation' })
  getReviews() {
    return this.reviewsService.findAllAdmin();
  }

  @Patch('reviews/:id')
  @ApiOperation({ summary: 'Approve, reject, or reply to a review' })
  moderateReview(@Param('id') id: string, @Body() dto: ModerateReviewDto) {
    return this.reviewsService.moderate(id, dto);
  }

  @Patch('content/:key')
  @ApiOperation({ summary: 'Update dynamic website content block' })
  updateContent(@Param('key') key: string, @Body() dto: AdminUpdateContentDto) {
    return this.contentService.upsertContent(key, dto.title, dto.content);
  }
}
