import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { CartItem } from './cart/cart-item.entity';
import { CartModule } from './cart/cart.module';
import { CatalogModule } from './catalog/catalog.module';
import { Lesson } from './catalog/entities/lesson.entity';
import { Product } from './catalog/entities/product.entity';
import { Review } from './catalog/entities/review.entity';
import { SeedService } from './database/seed.service';
import { Enrollment } from './learning/entities/enrollment.entity';
import { LessonProgress } from './learning/entities/lesson-progress.entity';
import { LearningModule } from './learning/learning.module';
import { OrderItem } from './orders/entities/order-item.entity';
import { Order } from './orders/entities/order.entity';
import { OrdersModule } from './orders/orders.module';
import { User } from './users/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        const synchronize =
          config.get<string>('DB_SYNCHRONIZE', 'true') === 'true';

        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            autoLoadEntities: true,
            synchronize,
          };
        }

        return {
          type: 'postgres',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: parseInt(config.get<string>('DB_PORT', '5432'), 10),
          username: config.get<string>('DB_USERNAME', 'postgres'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>('DB_NAME', 'atelier_dulce'),
          autoLoadEntities: true,
          synchronize,
        };
      },
    }),
    TypeOrmModule.forFeature([
      User,
      Product,
      Lesson,
      Review,
      CartItem,
      Order,
      OrderItem,
      Enrollment,
      LessonProgress,
    ]),
    AuthModule,
    CatalogModule,
    CartModule,
    OrdersModule,
    LearningModule,
    AdminModule,
  ],
  providers: [SeedService],
})
export class AppModule {}

