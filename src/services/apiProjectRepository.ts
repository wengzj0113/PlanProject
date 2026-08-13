import axios from 'axios'
import type { GanttTask, Project } from '../types/project'
import type { ProjectRepository } from './projectRepository'

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:3000/api', withCredentials: true, timeout: 15000 })
api.interceptors.request.use((config) => { const token = sessionStorage.getItem('construction-gantt.access-token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config })
const taskFromApi = (task: any): GanttTask => ({ id: String(task.id), text: task.name, parent: task.parentId ? String(task.parentId) : 0, start_date: String(task.startDate).slice(0, 10), end_date: String(task.endDate).slice(0, 10), progress: Number(task.progress), responsible: task.responsible ?? '', predecessor: task.predecessorId ? String(task.predecessorId) : undefined, notes: task.notes ?? '', open: true })
const projectFromApi = (project: any): Project => ({ id: String(project.id), name: project.name, createdAt: project.createdAt, updatedAt: project.updatedAt, tasks: (project.tasks ?? []).map(taskFromApi), version: project.version, createdBy: project.owner?.nickname ?? project.owner?.username, updatedBy: project.updatedBy?.nickname ?? project.updatedBy?.username })
const taskPayload = (project: Project) => project.tasks.map((task, index) => ({ id: task.id, parentId: task.parent === 0 ? null : task.parent, text: task.text, start_date: task.start_date, end_date: task.end_date, progress: task.progress, responsible: task.responsible, predecessor: task.predecessor, notes: task.notes, sortOrder: index }))
export class ApiProjectRepository implements ProjectRepository {
  async list() { return (await api.get('/projects')).data.map(projectFromApi) }
  async get(id: string) { return projectFromApi((await api.get(`/projects/${id}`)).data) }
  async create(project: Project) { return projectFromApi((await api.post('/projects', { name: project.name, description: '', version: 0, tasks: taskPayload(project) })).data) }
  async save(project: Project) { const response = await api.put(`/projects/${project.id}`, { name: project.name, version: project.version ?? 0, tasks: taskPayload(project) }); if (response.data.version !== undefined) project.version = response.data.version }
  async remove(id: string) { await api.delete(`/projects/${id}`) }
}
export async function login(username: string, password: string) { const response = await api.post('/auth/login', { username, password }); sessionStorage.setItem('construction-gantt.access-token', response.data.accessToken); sessionStorage.setItem('construction-gantt.user', JSON.stringify(response.data.user)); return response.data }
export async function register(username: string, password: string, nickname: string) { const response = await api.post('/auth/register', { username, password, nickname }); sessionStorage.setItem('construction-gantt.access-token', response.data.accessToken); sessionStorage.setItem('construction-gantt.user', JSON.stringify(response.data.user)); return response.data }
