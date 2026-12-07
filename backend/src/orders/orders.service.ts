import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartItem } from '../cart/cart-item.entity';
import { Product, ProductType } from '../catalog/entities/product.entity';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { CheckoutDto } from './dto/order.dto';
import { OrderItem } from './entities/order-item.entity';
import { Order, OrderStatus } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async checkout(userId: string, dto: CheckoutDto) {
    return this.dataSource.transaction(async (manager) => {
      const cartItems = await manager.find(CartItem, {
        where: { userId },
        relations: ['product'],
      });

      if (!cartItems.length) {
        throw new BadRequestException('Tu carrito está vacío');
      }

      const hasPhysicalItems = cartItems.some(
        (ci) => ci.product.type !== ProductType.COURSE,
      );

      if (
        hasPhysicalItems &&
        (!dto.shippingAddress || dto.shippingAddress.trim().length < 5)
      ) {
        throw new BadRequestException(
          'Ingresa una dirección de entrega para tus pasteles o insumos',
        );
      }

      for (const ci of cartItems) {
        if (!ci.product || !ci.product.active) {
          throw new BadRequestException(
            'Uno de los productos en tu carrito ya no está disponible',
          );
        }
        if (
          ci.product.type !== ProductType.COURSE &&
          ci.quantity > ci.product.stock
        ) {
          throw new BadRequestException(
            `Stock insuficiente para "${ci.product.title}". Disponible: ${ci.product.stock}`,
          );
        }
      }

      const subtotal = Number(
        cartItems
          .reduce((sum, ci) => sum + ci.product.price * ci.quantity, 0)
          .toFixed(2),
      );
      const shippingCost = !hasPhysicalItems || subtotal >= 95 ? 0 : 8.5;
      const total = Number((subtotal + shippingCost).toFixed(2));

      const orderNumber = `VD-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900,
      )}`;

      const order = manager.create(Order, {
        orderNumber,
        userId,
        status: hasPhysicalItems ? OrderStatus.PAID : OrderStatus.DELIVERED,
        subtotal,
        shippingCost,
        total,
        paymentMethod: dto.paymentMethod || 'CARD_DEMO',
        customerName: dto.customerName.trim(),
        shippingAddress: dto.shippingAddress?.trim() || null,
        deliveryNotes: dto.deliveryNotes?.trim() || null,
        items: cartItems.map((ci) =>
          manager.create(OrderItem, {
            productId: ci.product.id,
            productTitle: ci.product.title,
            productType: ci.product.type,
            productImage: ci.product.imageUrl,
            unitPrice: ci.product.price,
            quantity: ci.quantity,
          }),
        ),
      });

      const savedOrder = await manager.save(Order, order);

      for (const ci of cartItems) {
        if (ci.product.type === ProductType.COURSE) {
          const existingEnrollment = await manager.findOne(Enrollment, {
            where: { userId, productId: ci.product.id },
          });
          if (!existingEnrollment) {
            const enrollment = manager.create(Enrollment, {
              userId,
              productId: ci.product.id,
              orderId: savedOrder.id,
            });
            await manager.save(Enrollment, enrollment);
          }
        } else {
          await manager.decrement(
            Product,
            { id: ci.product.id },
            'stock',
            ci.quantity,
          );
        }
      }

      await manager.delete(CartItem, { userId });

      return savedOrder;
    });
  }

  async getMyOrders(userId: string) {
    return this.orderRepo.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, userId },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }
    return order;
  }
}

