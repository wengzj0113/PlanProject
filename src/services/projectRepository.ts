import type { Project } from '../types/project'
export interface ProjectRepository { list(): Promise<Project[]>; get(id: string): Promise<Project | undefined>; save(project: Project): Promise<void>; remove(id: string): Promise<void> }
