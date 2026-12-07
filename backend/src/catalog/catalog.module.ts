import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { Lesson } from './entities/lesson.entity';
import { Product } from './entities/product.entity';
import { Review } from './entities/review.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Lesson, Review, Enrollment])],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}

