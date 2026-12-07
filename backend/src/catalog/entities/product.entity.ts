import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { numericTransformer } from '../../common/numeric.transformer';
import { Lesson } from './lesson.entity';
import { Review } from './review.entity';

export enum ProductType {
  COURSE = 'COURSE',
  CAKE = 'CAKE',
  SUPPLY = 'SUPPLY',
}

export enum CourseLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export interface IngredientItem {
  name: string;
  amount: string;
  optional?: boolean;
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 160 })
  slug: string;

  @Column({ length: 180 })
  title: string;

  @Column({ length: 260 })
  subtitle: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ProductType,
    enumName: 'product_type',
  })
  type: ProductType;

  @Column({ length: 80 })
  category: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  price: number;

  @Column({
    name: 'original_price',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  originalPrice: number | null;

  @Column({ name: 'image_url', length: 500 })
  imageUrl: string;

  @Column({
    type: 'numeric',
    precision: 3,
    scale: 2,
    default: 4.8,
    transformer: numericTransformer,
  })
  rating: number;

  @Column({ name: 'reviews_count', type: 'int', default: 0 })
  reviewsCount: number;

  @Column({ type: 'int', default: 99 })
  stock: number;

  @Column({ default: false })
  featured: boolean;

  @Column({ default: true })
  active: boolean;

  @Column({
    type: 'enum',
    enum: CourseLevel,
    enumName: 'course_level',
    nullable: true,
  })
  level: CourseLevel | null;

  @Column({ name: 'duration_minutes', type: 'int', nullable: true })
  durationMinutes: number | null;

  @Column({ name: 'instructor_name', length: 120, nullable: true })
  instructorName: string | null;

  @Column({ type: 'int', nullable: true })
  servings: number | null;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  tags: string[];

  @Column({
    name: 'dietary_tags',
    type: 'text',
    array: true,
    default: () => "'{}'",
  })
  dietaryTags: string[];

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  ingredients: IngredientItem[];

  @Column({
    name: 'recommended_supply_slugs',
    type: 'text',
    array: true,
    default: () => "'{}'",
  })
  recommendedSupplySlugs: string[];

  @OneToMany(() => Lesson, (lesson) => lesson.product, { cascade: true })
  lessons: Lesson[];

  @OneToMany(() => Review, (review) => review.product)
  reviews: Review[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

