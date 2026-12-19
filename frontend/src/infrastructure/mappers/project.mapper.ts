import { Project } from "@/domain/entities/project.entity";

export interface ProjectApiItem {
  id: string;
  workspaceId?: string | null;
  key: string;
  name: string;
  description?: string | null;
  projectTypeKey?: string;
  style?: string;
  templateKey?: string;
  accessLevel?: string;
  defaultAssignee?: string;
  leadId?: string | null;
  url?: string | null;
  avatarUrl?: string | null;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectListApiResponse {
  items: ProjectApiItem[];
  total: number;
  offset?: number;
  limit?: number;
}

export class ProjectMapper {
  static toDomain(raw: ProjectApiItem): Project {
    return {
      id: raw.id,
      workspaceId: raw.workspaceId ?? undefined,
      key: raw.key,
      name: raw.name,
      description: raw.description ?? undefined,
      projectTypeKey: raw.projectTypeKey,
      style: raw.style,
      templateKey: raw.templateKey,
      accessLevel: raw.accessLevel,
      defaultAssignee: raw.defaultAssignee,
      leadId: raw.leadId ?? undefined,
      url: raw.url ?? undefined,
      avatarUrl: raw.avatarUrl ?? undefined,
      status: raw.status,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }

  static toDomainList(
    response: ProjectListApiResponse | ProjectApiItem[],
  ): Project[] {
    const list = Array.isArray(response) ? response : response.items;
    return list.map(ProjectMapper.toDomain);
  }
}
