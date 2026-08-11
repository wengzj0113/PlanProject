import type { GanttTask } from '../types/project'
export function toDhtmlxTasks(tasks: GanttTask[]) { return tasks.map((task) => ({ ...task, type: task.parent === 0 ? 'project' : 'task' })) }
export function toLinks(tasks: GanttTask[]) { return tasks.filter((task) => task.predecessor).map((task) => ({ id: `link-${task.id}`, source: task.predecessor!, target: task.id, type: '0' })) }
