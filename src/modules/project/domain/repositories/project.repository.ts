import { Project } from '../entities/project.entity';
import { ProjectStatus } from '../enums/project-status.enum';
import { ProjectMember } from '../entities/project-member.entity';

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');

export interface ProjectRepository {
  findById(id: string): Promise<Project | null>;

  findByKey(key: string): Promise<Project | null>;

  findMany(input: {
    offset: number;
    limit: number;
    search?: string;
    status?: ProjectStatus;
    userId?: string;
  }): Promise<{
    items: Project[];
    total: number;
  }>;

  existsByKey(key: string): Promise<boolean>;
  existsByWorkspaceAndKey(workspaceId: string, key: string): Promise<boolean>;

  save(project: Project): Promise<Project>;
  saveWithCreator(project: Project, creator: ProjectMember): Promise<Project>;

  delete(id: string): Promise<void>;
}
