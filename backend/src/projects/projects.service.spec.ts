import { ConflictException } from '@nestjs/common'
import { jest } from '@jest/globals'
import { ProjectsService } from './projects.service'
describe('ProjectsService', () => { it('rejects stale project versions', async () => { const findFirst: any = jest.fn(); findFirst.mockResolvedValue({ id: 1n, version: 3 }); const project = { findFirst }; const prisma = { project, $transaction: jest.fn(async (callback: (tx: any) => Promise<unknown>) => callback({ project })) }; const service = new ProjectsService(prisma as any); await expect(service.save(1n, 1n, { name: '项目', version: 2, tasks: [] })).rejects.toBeInstanceOf(ConflictException) }) })
