import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { WORKSPACE_REPOSITORY, type WorkspaceRepository } from '../../domain/repositories/workspace.repository';
import { WORKSPACE_MEMBER_REPOSITORY, type WorkspaceMemberRepository } from '../../domain/repositories/workspace-member.repository';

@Injectable()
export class ListWorkspaceMembersUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaces: WorkspaceRepository,
    @Inject(WORKSPACE_MEMBER_REPOSITORY) private readonly members: WorkspaceMemberRepository,
  ) {}

  async execute(input: { workspaceId: string; userId: string; offset: number; limit: number }) {
    if (!(await this.workspaces.findById(input.workspaceId))) throw new NotFoundException('Workspace not found');
    if (!(await this.members.findByWorkspaceAndUser(input.workspaceId, input.userId))) throw new ForbiddenException('You are not a workspace member');
    return this.members.findManyByWorkspaceId(input);
  }
}
