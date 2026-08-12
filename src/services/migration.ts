import axios from 'axios'
import { LocalStorageProjectRepository } from './storageRepository'

const normalizeDate = (value: string) => { const parts = value.split('-'); return parts.length === 3 ? `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}` : value }

export async function importLocalProjectsToCloud(baseURL: string, username: string, password: string): Promise<number> {
  const api = axios.create({ baseURL: baseURL.replace(/\/$/, ''), withCredentials: true })
  const login = await api.post('/auth/login', { username, password })
  api.defaults.headers.common.Authorization = `Bearer ${login.data.accessToken}`
  const projects = await new LocalStorageProjectRepository().list()
  for (const project of projects) {
    await api.post('/projects', { name: project.name, description: '从本地浏览器迁移', version: 0, tasks: project.tasks.map((task, index) => ({ id: task.id, parentId: task.parent === 0 ? null : task.parent, text: task.text, start_date: normalizeDate(task.start_date), end_date: normalizeDate(task.end_date), progress: task.progress, responsible: task.responsible, predecessor: task.predecessor, notes: task.notes, sortOrder: index })) })
  }
  return projects.length
}
