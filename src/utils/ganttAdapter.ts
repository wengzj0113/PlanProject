import type { GanttTask } from '../types/project'
import { parseDate } from './date'
export function toDhtmlxTasks(tasks: GanttTask[]) { return tasks.map((task) => ({ ...task, start_date: parseDate(task.start_date), end_date: parseDate(task.end_date), type: 'task' })) }
export function toLinks(tasks: GanttTask[]) { return tasks.filter((task) => task.predecessor).map((task) => ({ id: `link-${task.id}`, source: task.predecessor!, target: task.id, type: '0' })) }
