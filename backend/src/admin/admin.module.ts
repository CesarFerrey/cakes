import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from '../catalog/entities/lesson.entity';
import { Product } from '../catalog/entities/product.entity';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Lesson, Order, User, Enrollment])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
