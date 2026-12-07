import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { OrderStatus } from '../entities/order.entity';

export class CheckoutDto {
  @IsString()
  @MinLength(2)
  customerName: string;

  @IsOptional()
  @IsString()
  shippingAddress?: string;

  @IsOptional()
  @IsString()
  deliveryNotes?: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

