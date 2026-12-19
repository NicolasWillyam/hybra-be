export type WorkspaceStatus = "ACTIVE" | "ARCHIVED";

export interface Workspace {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  status: WorkspaceStatus;
  createdAt?: string;
  updatedAt?: string;
}
