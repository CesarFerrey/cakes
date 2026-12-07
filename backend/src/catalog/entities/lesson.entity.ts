import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.lessons, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ length: 180 })
  title: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'order_index', type: 'int' })
  orderIndex: number;

  @Column({ name: 'duration_minutes', type: 'int', default: 15 })
  durationMinutes: number;

  @Column({ name: 'baking_timer_minutes', type: 'int', nullable: true })
  bakingTimerMinutes: number | null;

  @Column({ name: 'video_preview_label', length: 120, nullable: true })
  videoPreviewLabel: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  checklist: string[];

  @Column({ name: 'chef_tip', type: 'text', nullable: true })
  chefTip: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

