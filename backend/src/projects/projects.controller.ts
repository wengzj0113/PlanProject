import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common'
import { JwtGuard } from '../auth/jwt.guard'
import { SaveProjectDto } from './dto'
import { ProjectsService } from './projects.service'
@UseGuards(JwtGuard) @Controller('projects') export class ProjectsController { constructor(private readonly projects: ProjectsService) {} @Get() list() { return this.projects.list() } @Get(':id') get(@Param('id', ParseIntPipe) id: number) { return this.projects.get(BigInt(id)) } @Post() create(@Req() req: any, @Body() dto: SaveProjectDto) { return this.projects.create(BigInt(req.user.sub), dto) } @Put(':id') save(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: SaveProjectDto) { return this.projects.save(BigInt(req.user.sub), BigInt(id), dto) } @Delete(':id') remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) { return this.projects.remove(BigInt(id), req.user.role) } }
