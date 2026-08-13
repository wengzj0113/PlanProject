import { ConflictException, ForbiddenException } from '@nestjs/common'
import { jest } from '@jest/globals'
import { ProjectsService } from './projects.service'

describe('ProjectsService', () => {
  it('rejects stale project versions', async () => {
    const findFirst: any = jest.fn(); findFirst.mockResolvedValue({ id: 1n, version: 3 })
    const project = { findFirst }
    const prisma = { project, $transaction: jest.fn(async (callback: (tx: any) => Promise<unknown>) => callback({ project })) }
    const service = new ProjectsService(prisma as any)
    await expect(service.save(1n, 1n, { name: '项目', version: 2, tasks: [] })).rejects.toBeInstanceOf(ConflictException)
  })

  it('lists projects for every authenticated employee instead of filtering by creator', async () => {
    const findMany: any = jest.fn(); findMany.mockResolvedValue([{ id: 1n }])
    const service = new ProjectsService({ project: { findMany } } as any)
    await expect(service.list()).resolves.toEqual([{ id: 1n }])
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { deleted: false } }))
  })

  it('allows an employee to edit a shared project and records the editor', async () => {
    const update: any = jest.fn(); update.mockResolvedValue({ id: 1n, version: 4, updatedById: 2n })
    const findFirst: any = jest.fn(); findFirst.mockResolvedValue({ id: 1n, version: 3 })
    const project = { findFirst, update }
    const task: any = { deleteMany: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() }; task.findMany.mockResolvedValue([])
    const prisma = { project, task, $transaction: jest.fn(async (callback: (tx: any) => Promise<unknown>) => callback({ project, task })) }
    const service = new ProjectsService(prisma as any)
    await service.save(2n, 1n, { name: '共享项目', version: 3, tasks: [] })
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ updatedById: 2n }) }))
  })

  it('rejects deletion by a regular employee', async () => {
    const service = new ProjectsService({ project: { findFirst: jest.fn() } } as any)
    await expect(service.remove(1n, 'EMPLOYEE')).rejects.toBeInstanceOf(ForbiddenException)
  })
})
