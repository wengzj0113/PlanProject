import type { GanttTask } from '../types/project'
import { getDescendantIds } from './taskTree'
export interface Validation { valid: boolean; message?: string }
export function validatePredecessor(tasks: GanttTask[], taskId: string, predecessorId?: string): Validation {
  if (!predecessorId) return { valid: true }; if (taskId === predecessorId) return { valid: false, message: '任务不能依赖自身' }; if (!tasks.some((task) => task.id === predecessorId)) return { valid: false, message: '前置任务不存在' }; if (getDescendantIds(tasks, taskId).includes(predecessorId)) return { valid: false, message: '不能依赖自己的子任务' }
  let current: string | undefined = predecessorId; const visited = new Set<string>(); while (current) { if (current === taskId) return { valid: false, message: '依赖关系不能形成循环' }; if (visited.has(current)) break; visited.add(current); current = tasks.find((task) => task.id === current)?.predecessor }
  return { valid: true }
}
export function findDependencyConflict(tasks: GanttTask[], taskId: string) { const task = tasks.find((item) => item.id === taskId); if (!task?.predecessor) return undefined; const previous = tasks.find((item) => item.id === task.predecessor); return previous && task.start_date <= previous.end_date && previous.progress < 100 ? '前置任务尚未完成，当前任务存在依赖冲突' : undefined }
