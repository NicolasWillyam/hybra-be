import { Project } from '../../../domain/entities/project.entity';

export class ProjectResponseDto {
  id: string;
  key?: string;
  name: string;
  description: string | null;
  projectType: string;
  leadId: string | null;
  url: string | null;
  avatarUrl: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;

  static fromDomain(project: Project): ProjectResponseDto {
    return {
      id: project.getId(),
      key: project.getKey(),
      name: project.getName(),
      description: project.getDescription() ?? null,
      projectType: project.getProjectType(),
      leadId: project.getLeadId() ?? null,
      url: project.getUrl() ?? null,
      avatarUrl: project.getAvatarUrl() ?? null,
      status: project.getStatus(),
      createdAt: project.getCreatedAt(),
      updatedAt: project.getUpdatedAt(),
    };
  }
}
