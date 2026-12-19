import type { Workspace } from "@/domain/entities/workspace.entity";

export interface WorkspaceApiResource {
  props: {
    id: string;
    ownerId: string;
    name: string;
    slug: string;
    status: "ACTIVE" | "ARCHIVED";
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface WorkspaceListApiResponse {
  items: WorkspaceApiResource[];
  total: number;
}

export class WorkspaceMapper {
  static toDomain(resource: WorkspaceApiResource): Workspace {
    return { ...resource.props };
  }
}
