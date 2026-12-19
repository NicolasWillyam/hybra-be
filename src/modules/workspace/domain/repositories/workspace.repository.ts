import { Workspace } from '../entities/workspace.entity';
import { WorkspaceStatus } from '../enums/workspace-status.enum';
import { WorkspaceMember } from '../entities/workspace-member.entity';

export const WORKSPACE_REPOSITORY = Symbol('WORKSPACE_REPOSITORY');

export interface WorkspaceRepository {
  findById(id: string): Promise<Workspace | null>;
  findByOwnerId(ownerId: string): Promise<Workspace | null>;
  findBySlug(slug: string): Promise<Workspace | null>;
  findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
    status?: WorkspaceStatus;
  }): Promise<{ items: Workspace[]; total: number }>;
  existsBySlug(slug: string): Promise<boolean>;
  save(workspace: Workspace): Promise<Workspace>;
  saveWithOwner(workspace: Workspace, owner: WorkspaceMember): Promise<Workspace>;
}
