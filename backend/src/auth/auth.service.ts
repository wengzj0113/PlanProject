import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../prisma.service'
import { LoginDto, RegisterDto } from './dto'

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { username: dto.username } })
    if (exists) throw new ConflictException('用户名已存在')
    const user = await this.prisma.user.create({ data: { username: dto.username, passwordHash: await bcrypt.hash(dto.password, 12), nickname: dto.nickname }, select: { id: true, username: true, nickname: true, role: true } })
    return this.issue(user)
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { username: dto.username } })
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash)) || !user.status) throw new UnauthorizedException('用户名或密码错误')
    return this.issue({ id: user.id, username: user.username, nickname: user.nickname, role: user.role })
  }

  private issue(user: { id: bigint; username: string; nickname: string | null; role: string }) {
    return { accessToken: this.jwt.sign({ sub: user.id.toString(), username: user.username, role: user.role }), user: { id: user.id.toString(), username: user.username, nickname: user.nickname, role: user.role } }
  }
}
