import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma.service'
import { SaveProjectDto, SaveTaskDto } from './dto'

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    return this.prisma.project.findMany({ where: { deleted: false }, include: { owner: { select: { username: true, nickname: true } }, updatedBy: { select: { username: true, nickname: true } }, tasks: { orderBy: { sortOrder: 'asc' } } }, orderBy: { updatedAt: 'desc' } })
  }

  async get(id: bigint) {
    const project = await this.prisma.project.findFirst({ where: { id, deleted: false }, include: { owner: { select: { username: true, nickname: true } }, updatedBy: { select: { username: true, nickname: true } }, tasks: { orderBy: { sortOrder: 'asc' } } } })
    if (!project) throw new NotFoundException('项目不存在')
    return project
  }

  async create(userId: bigint, dto: SaveProjectDto) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.create({ data: { ownerId: userId, updatedById: userId, name: dto.name, description: dto.description } })
      await this.replaceTasks(tx, project.id, dto.tasks)
      return tx.project.findUniqueOrThrow({ where: { id: project.id }, include: { owner: { select: { username: true, nickname: true } }, updatedBy: { select: { username: true, nickname: true } }, tasks: { orderBy: { sortOrder: 'asc' } } } })
    })
  }

  async save(userId: bigint, id: bigint, dto: SaveProjectDto) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.findFirst({ where: { id, deleted: false } })
      if (!project) throw new NotFoundException('项目不存在')
      if (project.version !== dto.version) throw new ConflictException({ message: '项目已被其他人修改，请刷新后重试', code: 'VERSION_CONFLICT', currentVersion: project.version })
      await this.replaceTasks(tx, id, dto.tasks)
      const next = await tx.project.update({ where: { id }, data: { name: dto.name, description: dto.description, updatedById: userId, version: { increment: 1 } } })
      return { ...next, tasks: await tx.task.findMany({ where: { projectId: id }, orderBy: { sortOrder: 'asc' } }) }
    })
  }

  async remove(id: bigint, role: string) {
    if (role !== 'ADMIN') throw new ForbiddenException('只有管理员可以删除项目')
    await this.get(id)
    await this.prisma.project.update({ where: { id }, data: { deleted: true } })
    return { success: true }
  }

  private async replaceTasks(tx: any, projectId: bigint, tasks: SaveTaskDto[]) {
    await tx.task.deleteMany({ where: { projectId } })
    const ids = new Map<string, bigint>()
    const created: Array<{ dto: SaveTaskDto; id: bigint }> = []
    for (const [index, task] of tasks.entries()) {
      const row = await tx.task.create({ data: { projectId, name: task.text, parentId: null, responsible: task.responsible, startDate: new Date(`${task.start_date}T00:00:00`), endDate: new Date(`${task.end_date}T00:00:00`), progress: task.progress, predecessorId: null, notes: task.notes, sortOrder: task.sortOrder ?? index } })
      ids.set(task.id ?? `index:${index}`, row.id)
      created.push({ dto: task, id: row.id })
    }
    for (const item of created) {
      await tx.task.update({ where: { id: item.id }, data: { parentId: item.dto.parentId ? ids.get(item.dto.parentId) ?? null : null, predecessorId: item.dto.predecessor ? ids.get(item.dto.predecessor) ?? null : null } })
    }
  }
}
