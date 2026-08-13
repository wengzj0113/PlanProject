export type TaskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type TaskStatus = 'completed' | 'in-progress' | 'not-started' | 'delayed'

export interface GanttTask {
  id: string
  text: string
  parent: string | 0
  start_date: string
  end_date: string
  progress: number
  responsible: string
  predecessor?: string
  notes?: string
  open?: boolean
}

export interface Project { id: string; name: string; createdAt: string; updatedAt: string; tasks: GanttTask[]; version?: number; createdBy?: string; updatedBy?: string }
export interface ProjectTemplate { name: string; description: string; tasks: GanttTask[] }
export interface ProjectStats { totalDuration: number; totalTasks: number; completed: number; inProgress: number; delayed: number; notStarted: number; completionRate: number; overallProgress: number }
