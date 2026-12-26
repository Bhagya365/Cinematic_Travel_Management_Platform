import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentProvider } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty()
  @IsString()
  bookingId: string;

  @ApiPropertyOptional({ enum: PaymentProvider, default: PaymentProvider.STRIPE })
  @IsOptional()
  @IsEnum(PaymentProvider)
  provider?: PaymentProvider;
}
