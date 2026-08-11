import type { GanttTask, ProjectStats } from '../types/project'
import { today } from './date'
import { getChildren, taskDuration } from './taskTree'
export function calculateProjectStats(tasks: GanttTask[], currentDate = today()): ProjectStats {
  const leaves = tasks.filter((task) => getChildren(tasks, task.id).length === 0); const delayed = leaves.filter((task) => currentDate > task.end_date && task.progress < 100); const completed = leaves.filter((task) => task.progress === 100); const notStarted = leaves.filter((task) => task.progress === 0); const duration = leaves.length ? Math.max(...leaves.map(taskDuration)) : 0
  return { totalDuration: duration, totalTasks: leaves.length, completed: completed.length, inProgress: leaves.length - completed.length - notStarted.length - delayed.length, delayed: delayed.length, notStarted: notStarted.length, completionRate: leaves.length ? Math.round((completed.length / leaves.length) * 100) : 0, overallProgress: leaves.length ? Math.round(leaves.reduce((sum, task) => sum + task.progress, 0) / leaves.length) : 0 }
}
