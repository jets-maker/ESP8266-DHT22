import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const httpLogger = new Logger('HTTP');

  app.setGlobalPrefix('v1', { exclude: ['/'] });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const origin = req.headers.origin ?? 'direct/iot';
      httpLogger.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms (Origin: ${origin})`,
      );
    });
    next();
  });

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Authorization',
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SmartLab Environment Monitor & Light Control API')
    .setDescription(
      'REST API & BFF Lintas Platform untuk Proyek 1 RLP (ESP8266 + DHT22 & React Dashboard)',
    )
    .setVersion('1.0.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`\n🚀 Server berhasil berjalan di: http://localhost:${port}`);
  console.log(`📚 Swagger UI Docs:     http://localhost:${port}/api/docs`);
  console.log(`📡 IoT Ingest (POST):   http://localhost:${port}/v1/sensor/ingest`);
  console.log(`📱 Sensor Mobile:       http://localhost:${port}/v1/sensor/mobile/dashboard`);
  console.log(`🌐 Sensor Web:          http://localhost:${port}/v1/sensor/web/analytics`);
  console.log(`📱 Light Mobile:        http://localhost:${port}/v1/light-control/mobile`);
  console.log(`🌐 Light Web:           http://localhost:${port}/v1/light-control/web\n`);
}
await bootstrap();
