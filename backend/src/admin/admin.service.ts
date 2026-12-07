import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpsertLessonDto, UpsertProductDto } from '../catalog/dto/catalog.dto';
import { Lesson } from '../catalog/entities/lesson.entity';
import { Product, ProductType } from '../catalog/entities/product.entity';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { UpdateOrderStatusDto } from '../orders/dto/order.dto';
import { Order, OrderStatus } from '../orders/entities/order.entity';
import { User } from '../users/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
  ) {}

  async getStats() {
    const [totalUsers, totalProducts, totalLessons, totalEnrollments, orders] =
      await Promise.all([
        this.userRepo.count(),
        this.productRepo.count(),
        this.lessonRepo.count(),
        this.enrollmentRepo.count(),
        this.orderRepo.find(),
      ]);

    const totalRevenue = orders
      .filter((o) => o.status !== OrderStatus.CANCELLED)
      .reduce((sum, o) => sum + Number(o.total), 0);

    const pendingOrders = orders.filter(
      (o) => o.status === OrderStatus.PENDING || o.status === OrderStatus.PAID,
    ).length;

    return {
      totalUsers,
      totalProducts,
      totalLessons,
      totalOrders: orders.length,
      totalEnrollments,
      pendingOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
    };
  }

  async listAllProducts() {
    const products = await this.productRepo.find({
      relations: ['lessons'],
      order: { createdAt: 'DESC' },
    });

    return products.map((p) => ({
      ...p,
      lessons: (p.lessons || []).sort((a, b) => a.orderIndex - b.orderIndex),
      lessonsCount: p.lessons?.length || 0,
    }));
  }

  async createProduct(dto: UpsertProductDto) {
    const slug = (dto.slug || this.slugify(dto.title)).trim().toLowerCase();
    const existing = await this.productRepo.findOne({ where: { slug } });
    if (existing) {
      throw new ConflictException(`Ya existe un producto con el slug "${slug}"`);
    }

    const product = this.productRepo.create({
      slug,
      title: dto.title.trim(),
      subtitle: dto.subtitle.trim(),
      description: dto.description.trim(),
      type: dto.type,
      category: dto.category.trim(),
      price: dto.price,
      originalPrice: dto.originalPrice ?? null,
      imageUrl: dto.imageUrl.trim(),
      rating: 4.8,
      reviewsCount: 0,
      stock: dto.type === ProductType.COURSE ? 999 : (dto.stock ?? 50),
      featured: dto.featured ?? false,
      active: dto.active ?? true,
      level: dto.level ?? null,
      durationMinutes: dto.durationMinutes ?? null,
      instructorName: dto.instructorName?.trim() || null,
      servings: dto.servings ?? null,
      tags: dto.tags || [],
      dietaryTags: dto.dietaryTags || [],
      ingredients: dto.ingredients || [],
      recommendedSupplySlugs: dto.recommendedSupplySlugs || [],
    });

    const saved = await this.productRepo.save(product);
    return { ...saved, lessons: [], lessonsCount: 0 };
  }

  async updateProduct(id: string, dto: Partial<UpsertProductDto>) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['lessons'],
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    Object.assign(product, {
      ...(dto.title !== undefined && { title: dto.title.trim() }),
      ...(dto.subtitle !== undefined && { subtitle: dto.subtitle.trim() }),
      ...(dto.description !== undefined && {
        description: dto.description.trim(),
      }),
      ...(dto.type !== undefined && { type: dto.type }),
      ...(dto.category !== undefined && { category: dto.category.trim() }),
      ...(dto.price !== undefined && { price: dto.price }),
      ...(dto.originalPrice !== undefined && {
        originalPrice: dto.originalPrice,
      }),
      ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl.trim() }),
      ...(dto.stock !== undefined && { stock: dto.stock }),
      ...(dto.featured !== undefined && { featured: dto.featured }),
      ...(dto.active !== undefined && { active: dto.active }),
      ...(dto.level !== undefined && { level: dto.level }),
      ...(dto.durationMinutes !== undefined && {
        durationMinutes: dto.durationMinutes,
      }),
      ...(dto.instructorName !== undefined && {
        instructorName: dto.instructorName,
      }),
      ...(dto.servings !== undefined && { servings: dto.servings }),
      ...(dto.tags !== undefined && { tags: dto.tags }),
      ...(dto.dietaryTags !== undefined && { dietaryTags: dto.dietaryTags }),
      ...(dto.ingredients !== undefined && { ingredients: dto.ingredients }),
      ...(dto.recommendedSupplySlugs !== undefined && {
        recommendedSupplySlugs: dto.recommendedSupplySlugs,
      }),
    });

    const saved = await this.productRepo.save(product);
    return {
      ...saved,
      lessons: (saved.lessons || []).sort(
        (a, b) => a.orderIndex - b.orderIndex,
      ),
      lessonsCount: saved.lessons?.length || 0,
    };
  }

  async deleteProduct(id: string) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    await this.productRepo.remove(product);
    return { deleted: true, id };
  }

  async getCourseLessons(productId: string) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Curso no encontrado');
    }
    return this.lessonRepo.find({
      where: { productId },
      order: { orderIndex: 'ASC' },
    });
  }

  async createLesson(productId: string, dto: UpsertLessonDto) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Curso no encontrado');
    }
    if (product.type !== ProductType.COURSE) {
      throw new BadRequestException(
        'Solo se pueden agregar lecciones a productos de tipo CURSO',
      );
    }

    const lesson = this.lessonRepo.create({
      productId,
      title: dto.title.trim(),
      summary: dto.summary.trim(),
      content: dto.content.trim(),
      orderIndex: dto.orderIndex,
      durationMinutes: dto.durationMinutes ?? 20,
      bakingTimerMinutes: dto.bakingTimerMinutes ?? null,
      videoPreviewLabel: dto.videoPreviewLabel?.trim() || null,
      checklist: (dto.checklist || []).filter((s) => s.trim().length > 0),
      chefTip: dto.chefTip?.trim() || null,
    });

    const saved = await this.lessonRepo.save(lesson);
    await this.recalculateCourseDuration(productId);
    return saved;
  }

  async updateLesson(lessonId: string, dto: Partial<UpsertLessonDto>) {
    const lesson = await this.lessonRepo.findOne({ where: { id: lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lección no encontrada');
    }

    Object.assign(lesson, {
      ...(dto.title !== undefined && { title: dto.title.trim() }),
      ...(dto.summary !== undefined && { summary: dto.summary.trim() }),
      ...(dto.content !== undefined && { content: dto.content.trim() }),
      ...(dto.orderIndex !== undefined && { orderIndex: dto.orderIndex }),
      ...(dto.durationMinutes !== undefined && {
        durationMinutes: dto.durationMinutes,
      }),
      ...(dto.bakingTimerMinutes !== undefined && {
        bakingTimerMinutes: dto.bakingTimerMinutes,
      }),
      ...(dto.videoPreviewLabel !== undefined && {
        videoPreviewLabel: dto.videoPreviewLabel?.trim() || null,
      }),
      ...(dto.checklist !== undefined && {
        checklist: dto.checklist.filter((s) => s.trim().length > 0),
      }),
      ...(dto.chefTip !== undefined && {
        chefTip: dto.chefTip?.trim() || null,
      }),
    });

    const saved = await this.lessonRepo.save(lesson);
    await this.recalculateCourseDuration(lesson.productId);
    return saved;
  }

  async deleteLesson(lessonId: string) {
    const lesson = await this.lessonRepo.findOne({ where: { id: lessonId } });
    if (!lesson) {
      throw new NotFoundException('Lección no encontrada');
    }
    const productId = lesson.productId;
    await this.lessonRepo.remove(lesson);
    await this.recalculateCourseDuration(productId);
    return { deleted: true, id: lessonId };
  }

  async listAllOrders() {
    const orders = await this.orderRepo.find({
      relations: ['items', 'user'],
      order: { createdAt: 'DESC' },
    });
    return orders.map((order) => ({
      ...order,
      user: order.user
        ? {
            id: order.user.id,
            fullName: order.user.fullName,
            email: order.user.email,
          }
        : null,
    }));
  }

  async updateOrderStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }
    order.status = dto.status;
    return this.orderRepo.save(order);
  }

  private async recalculateCourseDuration(productId: string) {
    const lessons = await this.lessonRepo.find({ where: { productId } });
    const total = lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
    if (total > 0) {
      await this.productRepo.update({ id: productId }, { durationMinutes: total });
    }
  }

  private slugify(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
