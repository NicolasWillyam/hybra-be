import type { Workspace } from "@/domain/entities/workspace.entity";

export interface WorkspacePage {
  items: Workspace[];
  total: number;
}

export interface WorkspaceRepository {
  list(input: { offset: number; limit: number }): Promise<WorkspacePage>;
  getById(workspaceId: string): Promise<Workspace>;
  create(input: { name: string }): Promise<Workspace>;
  update(workspaceId: string, input: { name: string }): Promise<Workspace>;
  archive(workspaceId: string): Promise<Workspace>;
}
