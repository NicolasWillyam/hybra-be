import { Project } from '../../../domain/entities/project.entity';

export interface ProjectResponse {
  id: string;
  workspaceId: string;
  key: string;
  name: string;
  description: string | null;

  projectTypeKey: string;
  style: string;
  templateKey: string;
  accessLevel: string;
  status: string;
  defaultAssignee: string;

  url: string | null;
  avatarUrls: {
    '16x16': string | null;
    '24x24': string | null;
    '32x32': string | null;
    '48x48': string | null;
  };

  category: string | null;

  lead: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  } | null;

  defaultBoardId: string | null;

  archivedAt: Date | null;
  archivedBy: string | null;

  createdBy: string;
  updatedBy: string;

  createdAt: Date;
  updatedAt: Date;

  permissions: {
    canAdminister: boolean;
    canCreateIssues: boolean;
    canDeleteProject: boolean;
  };
}

export class ProjectResponse {
  static fromDomain(project: Project) {
    return {
      id: project.getId(),
      workspaceId: project.getWorkspaceId(),
      key: project.getKey(),
      name: project.getName(),
      description: project.getDescription(),
      projectTypeKey: project.getProjectTypeKey(),
      style: project.getStyle(),
      templateKey: project.getTemplateKey(),
      accessLevel: project.getAccessLevel(),
      defaultAssignee: project.getDefaultAssignee(),
      leadId: project.getLeadId(),
      url: project.getUrl(),
      avatarUrl: project.getAvatarUrl(),
      status: project.getStatus(),
      createdAt: project.getCreatedAt(),
      updatedAt: project.getUpdatedAt(),
    };
  }
}
