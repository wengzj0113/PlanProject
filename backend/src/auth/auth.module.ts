import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { PrismaService } from '../prisma.service'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { JwtGuard } from './jwt.guard'
@Module({ imports: [JwtModule.register({ secret: process.env.JWT_SECRET ?? 'dev-only-secret', signOptions: { expiresIn: (process.env.JWT_ACCESS_EXPIRES ?? '15m') as any } })], controllers: [AuthController], providers: [AuthService, JwtGuard, PrismaService], exports: [JwtGuard, JwtModule] }) export class AuthModule {}
