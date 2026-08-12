import { defineStore } from 'pinia'
import type { GanttTask, Project } from '../types/project'
import { aggregateParentFields, getChildren, getDescendantIds, getLevel } from '../utils/taskTree'
import { isValidDateRange } from '../utils/date'
import { validatePredecessor } from '../utils/dependency'
import { ApiProjectRepository } from '../services/apiProjectRepository'
import { LocalStorageProjectRepository } from '../services/storageRepository'

const repo = import.meta.env.VITE_DATA_MODE === 'api' ? new ApiProjectRepository() : new LocalStorageProjectRepository()
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value))
const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export const useProjectStore = defineStore('projects', {
  state: () => ({ projects: [] as Project[], currentProjectId: '', isLoading: false, error: '', dirty: false, history: [] as Project[], future: [] as Project[] }),
  getters: { currentProject: (state) => state.projects.find((item) => item.id === state.currentProjectId) },
  actions: {
    async loadProjects() { this.isLoading = true; try { this.projects = await repo.list(); this.currentProjectId = this.projects[0]?.id ?? '' } catch (error) { this.error = error instanceof Error ? error.message : '读取项目失败' } finally { this.isLoading = false } },
    async createProject(name: string, tasks: GanttTask[] = []) { const project: Project = { id: createId(), name: name.trim(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), tasks: aggregateParentFields(copy(tasks)), version: 0 }; const saved = await repo.create(project); this.projects.push(saved); this.currentProjectId = saved.id; return saved },
    async duplicateProject(source: Project) { const idMap = new Map(source.tasks.map((task) => [task.id, createId()])); const tasks: GanttTask[] = copy(source.tasks).map((task) => ({ ...task, id: idMap.get(task.id)!, parent: task.parent === 0 ? 0 : (idMap.get(task.parent) ?? 0), predecessor: task.predecessor ? idMap.get(task.predecessor) : undefined })); return this.createProject(`${source.name} - 副本`, tasks) },
    async renameProject(projectId: string, name: string) { const project = this.projects.find((item) => item.id === projectId); if (!project || !name.trim()) return; project.name = name.trim(); await this.persist(project) },
    async deleteProject(projectId: string) { await repo.remove(projectId); this.projects = this.projects.filter((item) => item.id !== projectId); if (this.currentProjectId === projectId) this.currentProjectId = this.projects[0]?.id ?? '' },
    setCurrentProject(id: string) { this.currentProjectId = id },
    async persist(project?: Project) { const target = project ?? this.projects.find((item) => item.id === this.currentProjectId); if (!target) return; target.updatedAt = new Date().toISOString(); await repo.save(copy(target)); this.dirty = false },
    snapshot() { if (this.currentProject) { this.history.push(copy(this.currentProject)); if (this.history.length > 30) this.history.shift(); this.future = [] } },
    async updateTask(taskId: string, patch: Partial<GanttTask>) { const project = this.currentProject; const task = project?.tasks.find((item) => item.id === taskId); if (!project || !task) return; const start = patch.start_date ?? task.start_date; const end = patch.end_date ?? task.end_date; if (!isValidDateRange(start, end)) throw new Error('计划结束日期不能早于开始日期'); if (patch.predecessor !== undefined) { const validation = validatePredecessor(project.tasks, taskId, patch.predecessor); if (!validation.valid) throw new Error(validation.message) }; this.snapshot(); Object.assign(task, patch); project.tasks = aggregateParentFields(project.tasks); this.dirty = true; await this.persist(project) },
    async addTask(parent: string | 0, partial: Partial<GanttTask> = {}) { const project = this.currentProject; if (!project) return; const parentTask = parent === 0 ? undefined : project.tasks.find((task) => task.id === parent); const level = parent === 0 ? 1 : getLevel(parentTask!, project.tasks) + 1; if (level > 10) throw new Error('最多支持十级 WBS'); this.snapshot(); const start = partial.start_date ?? parentTask?.start_date ?? '2026-08-11'; const end = partial.end_date ?? parentTask?.end_date ?? start; const task: GanttTask = { id: createId(), text: partial.text ?? '新任务', parent, start_date: start, end_date: end, progress: partial.progress ?? 0, responsible: partial.responsible ?? '', notes: partial.notes }; if (parent === 0) project.tasks.push(task); else { const subtreeIds = [parent, ...getDescendantIds(project.tasks, parent)]; const lastIndex = project.tasks.findIndex((item) => item.id === subtreeIds[subtreeIds.length - 1]); project.tasks.splice(lastIndex + 1, 0, task) } project.tasks = aggregateParentFields(project.tasks); this.dirty = true; await this.persist(project) },
    async deleteTask(taskId: string, cascade = true) { const project = this.currentProject; if (!project) return; this.snapshot(); const ids = cascade ? [taskId, ...getDescendantIds(project.tasks, taskId)] : [taskId]; project.tasks = aggregateParentFields(project.tasks.filter((task) => !ids.includes(task.id))); this.dirty = true; await this.persist(project) },
    async moveTask(taskId: string, direction: -1 | 1) { const project = this.currentProject; const task = project?.tasks.find((item) => item.id === taskId); if (!project || !task) return; const siblings = getChildren(project.tasks, task.parent); const index = siblings.findIndex((item) => item.id === taskId); const target = siblings[index + direction]; if (!target) return; this.snapshot(); const a = project.tasks.indexOf(task); const b = project.tasks.indexOf(target); [project.tasks[a], project.tasks[b]] = [project.tasks[b], project.tasks[a]]; await this.persist(project) },
    async undo() { const project = this.currentProject; const previous = this.history.pop(); if (!project || !previous) return; this.future.push(copy(project)); Object.assign(project, copy(previous)); await this.persist(project) },
    async redo() { const project = this.currentProject; const next = this.future.pop(); if (!project || !next) return; this.history.push(copy(project)); Object.assign(project, copy(next)); await this.persist(project) },
  },
})
