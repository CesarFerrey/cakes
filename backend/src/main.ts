import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [
      config.get<string>('FRONTEND_URL', 'http://localhost:4200'),
      'http://localhost:4200',
      'http://127.0.0.1:4200',
    ],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const port = parseInt(config.get<string>('PORT', '3000'), 10);
  await app.listen(port);
  console.log(`🎂 Vadnal's API escuchando en http://localhost:${port}/api`);
}

bootstrap();

