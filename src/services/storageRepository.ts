import type { Project } from '../types/project'
import type { ProjectRepository } from './projectRepository'

const KEY = 'construction-gantt.projects.v1'
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

export class LocalStorageProjectRepository implements ProjectRepository {
  async list() {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    try { return JSON.parse(raw) as Project[] } catch {
      localStorage.removeItem(KEY)
      throw new Error('本地项目数据损坏，已清空并可重新创建')
    }
  }
  async get(id: string) { return (await this.list()).find((project) => project.id === id) }
  async create(project: Project) { await this.save(project); return clone(project) }
  async save(project: Project) {
    const projects = await this.list()
    const next = projects.filter((item) => item.id !== project.id)
    next.push(clone({ ...project, version: project.version ?? 0 }))
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { throw new Error('本地存储空间不足，请导出或删除旧项目') }
  }
  async remove(id: string) {
    const projects = await this.list()
    localStorage.setItem(KEY, JSON.stringify(projects.filter((project) => project.id !== id)))
  }
}
