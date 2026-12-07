import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { CatalogQueryDto, CreateReviewDto } from './dto/catalog.dto';
import { Lesson } from './entities/lesson.entity';
import { Product, ProductType } from './entities/product.entity';
import { Review } from './entities/review.entity';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
  ) {}

  async findAll(query: CatalogQueryDto) {
    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.lessons', 'lesson')
      .where('product.active = :active', { active: true });

    if (
      query.type &&
      query.type !== 'ALL' &&
      Object.values(ProductType).includes(query.type as ProductType)
    ) {
      qb.andWhere('product.type = :type', { type: query.type });
    }

    if (query.category && query.category !== 'ALL') {
      qb.andWhere('LOWER(product.category) = LOWER(:category)', {
        category: query.category.trim(),
      });
    }

    if (query.level) {
      qb.andWhere('product.level = :level', { level: query.level });
    }

    if (query.dietary) {
      qb.andWhere(':dietary = ANY(product.dietary_tags)', {
        dietary: query.dietary.trim(),
      });
    }

    if (query.search && query.search.trim().length > 0) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        `(
          LOWER(product.title) LIKE :search
          OR LOWER(product.subtitle) LIKE :search
          OR LOWER(product.description) LIKE :search
          OR LOWER(product.category) LIKE :search
          OR LOWER(COALESCE(product.instructor_name, '')) LIKE :search
          OR LOWER(array_to_string(product.tags, ' ')) LIKE :search
        )`,
        { search },
      );
    }

    if (query.minPrice !== undefined && !Number.isNaN(query.minPrice)) {
      qb.andWhere('product.price >= :minPrice', { minPrice: query.minPrice });
    }

    if (query.maxPrice !== undefined && !Number.isNaN(query.maxPrice)) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice: query.maxPrice });
    }

    if (query.featured === 'true') {
      qb.andWhere('product.featured = true');
    }

    if (query.inStockOnly === 'true') {
      qb.andWhere('product.stock > 0');
    }

    switch (query.sort) {
      case 'price_asc':
        qb.orderBy('product.price', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('product.price', 'DESC');
        break;
      case 'rating':
        qb.orderBy('product.rating', 'DESC').addOrderBy(
          'product.reviewsCount',
          'DESC',
        );
        break;
      case 'newest':
        qb.orderBy('product.createdAt', 'DESC');
        break;
      case 'featured':
      default:
        qb.orderBy('product.featured', 'DESC')
          .addOrderBy('product.rating', 'DESC')
          .addOrderBy('product.createdAt', 'DESC');
        break;
    }

    qb.addOrderBy('lesson.orderIndex', 'ASC');

    const items = await qb.getMany();
    return {
      total: items.length,
      items: items.map((item) => ({
        ...item,
        lessonsCount: item.lessons?.length || 0,
      })),
    };
  }

  async getFacets() {
    const products = await this.productRepo.find({ where: { active: true } });

    const typeCounts: Record<string, number> = {
      ALL: products.length,
      COURSE: 0,
      CAKE: 0,
      SUPPLY: 0,
    };
    const categoryMap = new Map<string, number>();
    const dietarySet = new Set<string>();
    let minPrice = Number.POSITIVE_INFINITY;
    let maxPrice = 0;

    for (const p of products) {
      typeCounts[p.type] = (typeCounts[p.type] || 0) + 1;
      categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1);
      for (const tag of p.dietaryTags || []) {
        dietarySet.add(tag);
      }
      if (p.price < minPrice) minPrice = p.price;
      if (p.price > maxPrice) maxPrice = p.price;
    }

    return {
      typeCounts,
      categories: Array.from(categoryMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      dietaryTags: Array.from(dietarySet).sort(),
      priceRange: {
        min: products.length ? Math.floor(minPrice) : 0,
        max: products.length ? Math.ceil(maxPrice) : 200,
      },
    };
  }

  async findBySlug(slug: string, userId?: string) {
    const product = await this.productRepo.findOne({
      where: { slug },
      relations: ['lessons', 'reviews', 'reviews.user'],
    });

    if (!product) {
      throw new NotFoundException('Producto o curso no encontrado');
    }

    product.lessons = (product.lessons || []).sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );

    const recommendedSupplies =
      product.recommendedSupplySlugs &&
      product.recommendedSupplySlugs.length > 0
        ? await this.productRepo.find({
            where: { slug: In(product.recommendedSupplySlugs), active: true },
          })
        : [];

    let enrolled = false;
    if (userId && product.type === ProductType.COURSE) {
      const enrollment = await this.enrollmentRepo.findOne({
        where: { userId, productId: product.id },
      });
      enrolled = Boolean(enrollment);
    }

    return {
      ...product,
      lessonsCount: product.lessons.length,
      enrolled,
      recommendedSupplies,
      reviews: (product.reviews || [])
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt,
          authorName: r.user?.fullName || 'Estudiante',
          authorColor: r.user?.avatarColor || '#b55264',
        })),
    };
  }

  async addReview(slug: string, userId: string, dto: CreateReviewDto) {
    const product = await this.productRepo.findOne({ where: { slug } });
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    let review = await this.reviewRepo.findOne({
      where: { productId: product.id, userId },
    });

    if (review) {
      review.rating = dto.rating;
      review.comment = dto.comment.trim();
    } else {
      review = this.reviewRepo.create({
        productId: product.id,
        userId,
        rating: dto.rating,
        comment: dto.comment.trim(),
      });
    }

    await this.reviewRepo.save(review);

    const stats = await this.reviewRepo
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.product_id = :productId', { productId: product.id })
      .getRawOne();

    product.rating = Number(parseFloat(stats.avg || '4.8').toFixed(2));
    product.reviewsCount = parseInt(stats.count || '0', 10);
    await this.productRepo.save(product);

    return this.findBySlug(slug, userId);
  }
}

