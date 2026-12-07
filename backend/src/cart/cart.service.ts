import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product, ProductType } from '../catalog/entities/product.entity';
import { CartItem } from './cart-item.entity';
import { AddCartItemDto, SyncCartDto, UpdateCartItemDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async getCart(userId: string) {
    const items = await this.cartRepo.find({
      where: { userId },
      relations: ['product'],
      order: { createdAt: 'ASC' },
    });

    const validItems = items.filter((item) => item.product && item.product.active);

    const subtotal = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const hasPhysicalItems = validItems.some(
      (item) => item.product.type !== ProductType.COURSE,
    );
    const shippingCost =
      !hasPhysicalItems || subtotal === 0 || subtotal >= 95 ? 0 : 8.5;
    const total = Number((subtotal + shippingCost).toFixed(2));
    const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
      items: validItems,
      itemCount,
      hasPhysicalItems,
      subtotal: Number(subtotal.toFixed(2)),
      shippingCost,
      freeShippingThreshold: 95,
      total,
    };
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    const product = await this.productRepo.findOne({
      where: { id: dto.productId, active: true },
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const desiredAdd =
      product.type === ProductType.COURSE ? 1 : dto.quantity || 1;

    let cartItem = await this.cartRepo.findOne({
      where: { userId, productId: product.id },
    });

    if (cartItem) {
      if (product.type === ProductType.COURSE) {
        cartItem.quantity = 1;
      } else {
        const nextQty = cartItem.quantity + desiredAdd;
        if (nextQty > product.stock) {
          throw new BadRequestException(
            `Solo hay ${product.stock} unidades disponibles de "${product.title}"`,
          );
        }
        cartItem.quantity = nextQty;
      }
    } else {
      if (product.type !== ProductType.COURSE && desiredAdd > product.stock) {
        throw new BadRequestException(
          `Solo hay ${product.stock} unidades disponibles de "${product.title}"`,
        );
      }
      cartItem = this.cartRepo.create({
        userId,
        productId: product.id,
        quantity: desiredAdd,
      });
    }

    await this.cartRepo.save(cartItem);
    return this.getCart(userId);
  }

  async updateItem(userId: string, productId: string, dto: UpdateCartItemDto) {
    const cartItem = await this.cartRepo.findOne({
      where: { userId, productId },
      relations: ['product'],
    });
    if (!cartItem) {
      throw new NotFoundException('Artículo no encontrado en el carrito');
    }

    if (cartItem.product.type === ProductType.COURSE) {
      cartItem.quantity = 1;
    } else {
      if (dto.quantity > cartItem.product.stock) {
        throw new BadRequestException(
          `Stock máximo disponible: ${cartItem.product.stock}`,
        );
      }
      cartItem.quantity = dto.quantity;
    }

    await this.cartRepo.save(cartItem);
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    await this.cartRepo.delete({ userId, productId });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.cartRepo.delete({ userId });
    return this.getCart(userId);
  }

  async syncCart(userId: string, dto: SyncCartDto) {
    for (const item of dto.items || []) {
      try {
        await this.addItem(userId, item);
      } catch {
        // Skip invalid or out-of-stock guest items safely
      }
    }
    return this.getCart(userId);
  }
}

