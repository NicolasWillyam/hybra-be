import type { Project } from "@/domain/entities/project.entity";

export interface ProjectListOptions {
  offset?: number;
  limit?: number;
  search?: string;
}

export interface ProjectPage {
  items: Project[];
  total: number;
}

export interface ProjectRepository {
  getProjects(options?: ProjectListOptions): Promise<ProjectPage>;
  getProjectById(id: string): Promise<Project>;
}
