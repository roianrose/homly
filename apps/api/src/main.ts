import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const allowedOrigins = process.env.WEB_ORIGIN?.split(',') ?? ['http://localhost:3000'];
  const app = await NestFactory.create(AppModule, { cors: { origin: allowedOrigins, credentials: true } });
  app.setGlobalPrefix('v1');
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, '0.0.0.0');
}
void bootstrap();
