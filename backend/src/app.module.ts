import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { PrismaService } from './prisma.service'
import { ProjectsModule } from './projects/projects.module'
@Module({ imports: [ConfigModule.forRoot({ isGlobal: true }), AuthModule, ProjectsModule], providers: [PrismaService] }) export class AppModule {}
