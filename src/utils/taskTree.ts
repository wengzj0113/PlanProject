import type { GanttTask } from '../types/project'
import { diffDays } from './date'

export function getChildren(tasks: GanttTask[], parent: string | 0) { return tasks.filter((task) => task.parent === parent) }
export function getDescendantIds(tasks: GanttTask[], id: string): string[] { const children = getChildren(tasks, id); return children.flatMap((task) => [task.id, ...getDescendantIds(tasks, task.id)]) }
export function getLevel(task: GanttTask, tasks: GanttTask[]): 1 | 2 | 3 { let level = 1; let parent = task.parent; while (parent !== 0) { level++; parent = tasks.find((t) => t.id === parent)?.parent ?? 0 } return Math.min(level, 3) as 1 | 2 | 3 }
export function flattenTaskTree(tasks: GanttTask[]) { const result: GanttTask[] = []; const walk = (parent: string | 0) => { for (const task of getChildren(tasks, parent)) { result.push(task); walk(task.id) } }; walk(0); return result }
export function aggregateParentFields(tasks: GanttTask[]): GanttTask[] {
  const result = tasks.map((task) => ({ ...task }))
  for (let index = result.length - 1; index >= 0; index--) { const task = result[index]; const children = result.filter((child) => child.parent === task.id); if (children.length) { task.start_date = children.reduce((min, child) => child.start_date < min ? child.start_date : min, children[0].start_date); task.end_date = children.reduce((max, child) => child.end_date > max ? child.end_date : max, children[0].end_date); task.progress = Math.round(children.reduce((sum, child) => sum + child.progress, 0) / children.length) } }
  return result
}
export function taskDuration(task: GanttTask) { return diffDays(task.start_date, task.end_date) + 1 }
