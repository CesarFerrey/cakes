import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UpsertLessonDto, UpsertProductDto } from '../catalog/dto/catalog.dto';
import { UpdateOrderStatusDto } from '../orders/dto/order.dto';
import { UserRole } from '../users/user.entity';
import { AdminService } from './admin.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('products')
  listAllProducts() {
    return this.adminService.listAllProducts();
  }

  @Post('products')
  createProduct(@Body() dto: UpsertProductDto) {
    return this.adminService.createProduct(dto);
  }

  @Patch('products/:id')
  updateProduct(
    @Param('id') id: string,
    @Body() dto: Partial<UpsertProductDto>,
  ) {
    return this.adminService.updateProduct(id, dto);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.adminService.deleteProduct(id);
  }

  @Get('products/:id/lessons')
  getCourseLessons(@Param('id') id: string) {
    return this.adminService.getCourseLessons(id);
  }

  @Post('products/:id/lessons')
  createLesson(@Param('id') id: string, @Body() dto: UpsertLessonDto) {
    return this.adminService.createLesson(id, dto);
  }

  @Patch('lessons/:lessonId')
  updateLesson(
    @Param('lessonId') lessonId: string,
    @Body() dto: Partial<UpsertLessonDto>,
  ) {
    return this.adminService.updateLesson(lessonId, dto);
  }

  @Delete('lessons/:lessonId')
  deleteLesson(@Param('lessonId') lessonId: string) {
    return this.adminService.deleteLesson(lessonId);
  }

  @Get('orders')
  listAllOrders() {
    return this.adminService.listAllOrders();
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.adminService.updateOrderStatus(id, dto);
  }
}
