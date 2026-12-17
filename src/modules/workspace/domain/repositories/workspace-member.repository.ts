import { WorkspaceMember } from '../entities/workspace-member.entity';

export const WORKSPACE_MEMBER_REPOSITORY = Symbol(
  'WORKSPACE_MEMBER_REPOSITORY',
);

export interface WorkspaceMemberRepository {
  findByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMember | null>;

  findManyByWorkspaceId(input: {
    workspaceId: string;
    offset: number;
    limit: number;
  }): Promise<{ items: WorkspaceMember[]; total: number }>;

  save(member: WorkspaceMember): Promise<WorkspaceMember>;
  delete(workspaceId: string, userId: string): Promise<void>;
}