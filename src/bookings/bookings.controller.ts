import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUserPayload, CurrentUser } from '../common/decorators/current-user.decorator';
import { BookingsService } from './bookings.service';
import { CancelBookingDto, CreateBookingDto } from './dto/bookings.dto';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a new travel booking (checks capacity in DB transaction)' })
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(userId, dto);
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'List bookings belonging to the authenticated customer' })
  findMyBookings(@CurrentUser('userId') userId: string) {
    return this.bookingsService.findMyBookings(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details (owner or admin only)' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUserPayload) {
    return this.bookingsService.findOne(id, user.userId, user.role as Role);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel or request cancellation of a booking' })
  cancel(
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CancelBookingDto,
  ) {
    return this.bookingsService.requestCancellation(id, userId, dto);
  }
}
