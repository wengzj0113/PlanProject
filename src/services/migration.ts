import axios from 'axios'
import { LocalStorageProjectRepository } from './storageRepository'
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:3000/api', withCredentials: true })
export async function importLocalProjectsToCloud(): Promise<number> {
  const token = sessionStorage.getItem('construction-gantt.access-token')
  if (!token) throw new Error('请先登录云端账号')
  api.defaults.headers.common.Authorization = `Bearer ${token}`
  const projects = await new LocalStorageProjectRepository().list()
  for (const project of projects) {
    await api.post('/projects', { name: project.name, description: '从本地浏览器迁移', version: 0, tasks: project.tasks.map((task, index) => ({ id: task.id, parentId: task.parent === 0 ? null : task.parent, text: task.text, start_date: task.start_date, end_date: task.end_date, progress: task.progress, responsible: task.responsible, predecessor: task.predecessor, notes: task.notes, sortOrder: index })) })
  }
  return projects.length
}
