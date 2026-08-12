import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
// Prisma returns BigInt identifiers; JSON APIs expose them as strings for browser clients.
;(BigInt.prototype as any).toJSON = function () { return this.toString() }
async function bootstrap() { const app = await NestFactory.create(AppModule); app.setGlobalPrefix('api'); app.use(cookieParser()); app.enableCors({ origin: process.env.FRONTEND_ORIGIN?.split(',') ?? true, credentials: true }); app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true })); await app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1') }
bootstrap()
