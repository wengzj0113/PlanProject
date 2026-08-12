import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
async function bootstrap() { const app = await NestFactory.create(AppModule); app.setGlobalPrefix('api'); app.use(cookieParser()); app.enableCors({ origin: process.env.FRONTEND_ORIGIN?.split(',') ?? true, credentials: true }); app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true })); await app.listen(Number(process.env.PORT ?? 3000)) }
bootstrap()
