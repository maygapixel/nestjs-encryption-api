import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  const config = new DocumentBuilder().setTitle('Encryption API').setDescription('Hybrid AES/RSA coding assignment').setVersion('1.0').build();
  SwaggerModule.setup('api-docs', app, SwaggerModule.createDocument(app, config));
  await app.listen(Number(process.env.PORT || 3000));
}
bootstrap();
