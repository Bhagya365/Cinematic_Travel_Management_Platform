import { Body, Controller, Get, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CreateCheckoutDto } from './dto/payments.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  @ApiOperation({ summary: 'Initiate sandbox/gateway checkout for a booking' })
  createCheckout(@CurrentUser('userId') userId: string, @Body() dto: CreateCheckoutDto) {
    return this.paymentsService.createCheckout(userId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('my-payments')
  @ApiOperation({ summary: 'Get authenticated customer payment history' })
  getMyPayments(@CurrentUser('userId') userId: string) {
    return this.paymentsService.getMyPayments(userId);
  }

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint (signature verified)' })
  handleStripeWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    return this.paymentsService.handleStripeWebhook(req.rawBody, signature);
  }

  @Public()
  @Post('webhook/payhere')
  @ApiOperation({ summary: 'PayHere notify_url webhook endpoint (md5sig verified)' })
  handlePayHereWebhook(@Body() payload: Record<string, string>) {
    return this.paymentsService.handlePayHereWebhook(payload);
  }
}
