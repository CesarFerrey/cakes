import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CheckoutDto } from './dto/order.dto';
import { OrdersService } from './orders.service';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  checkout(
    @Request() req: { user: { id: string } },
    @Body() dto: CheckoutDto,
  ) {
    return this.ordersService.checkout(req.user.id, dto);
  }

  @Get('my')
  getMyOrders(@Request() req: { user: { id: string } }) {
    return this.ordersService.getMyOrders(req.user.id);
  }

  @Get(':id')
  getOrderById(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.ordersService.getOrderById(req.user.id, id);
  }
}

