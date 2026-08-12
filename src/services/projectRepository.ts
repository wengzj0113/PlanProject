import type { Project } from '../types/project'
export interface ProjectRepository { list(): Promise<Project[]>; get(id: string): Promise<Project | undefined>; create(project: Project): Promise<Project>; save(project: Project): Promise<void>; remove(id: string): Promise<void> }
