import type { GanttTask } from '../types/project'
import { getChildren } from './taskTree'

export function getTaskNumber(task: GanttTask, tasks: GanttTask[]): string {
  const siblings = getChildren(tasks, task.parent)
  const position = siblings.findIndex((item) => item.id === task.id) + 1
  if (task.parent === 0 || position < 1) return String(Math.max(position, 1))
  const parent = tasks.find((item) => item.id === task.parent)
  return parent ? `${getTaskNumber(parent, tasks)}.${position}` : String(position)
}
