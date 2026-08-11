import { describe, expect, it, beforeEach } from 'vitest'
import { LocalStorageProjectRepository } from '../../src/services/storageRepository'
import type { Project } from '../../src/types/project'
const project: Project = { id: 'p1', name: '测试项目', createdAt: '2026-08-11', updatedAt: '2026-08-11', tasks: [] }
describe('local storage repository', () => { beforeEach(() => localStorage.clear()); it('persists, updates and removes projects', async () => { const repo = new LocalStorageProjectRepository(); await repo.save(project); expect((await repo.list()).length).toBe(1); await repo.save({ ...project, name: '已更新' }); expect((await repo.get('p1'))?.name).toBe('已更新'); await repo.remove('p1'); expect(await repo.list()).toEqual([]) }) })
