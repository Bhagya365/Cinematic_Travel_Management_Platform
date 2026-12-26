import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { InquiriesModule } from '../inquiries/inquiries.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [InquiriesModule, ReviewsModule, ContentModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
