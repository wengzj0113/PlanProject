import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common'
import { Response } from 'express'
import { AuthService } from './auth.service'
import { JwtGuard } from './jwt.guard'
import { LoginDto, RegisterDto } from './dto'
@Controller('auth') export class AuthController { constructor(private readonly auth: AuthService) {} @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto) } @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto) } @Get('me') me(@Req() request: any) { return request.user } }
