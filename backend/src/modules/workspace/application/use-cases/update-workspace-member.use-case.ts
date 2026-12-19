import { ConflictException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';
import { WorkspaceStatus } from '../../domain/enums/workspace-status.enum';
import { WORKSPACE_REPOSITORY, type WorkspaceRepository } from '../../domain/repositories/workspace.repository';
import { WORKSPACE_MEMBER_REPOSITORY, type WorkspaceMemberRepository } from '../../domain/repositories/workspace-member.repository';

@Injectable()
export class UpdateWorkspaceMemberUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaces: WorkspaceRepository,
    @Inject(WORKSPACE_MEMBER_REPOSITORY) private readonly members: WorkspaceMemberRepository,
  ) {}

  async execute(input: { workspaceId: string; actorId: string; userId: string; role: WorkspaceRole }) {
    const workspace = await this.workspaces.findById(input.workspaceId);
    if (!workspace) throw new NotFoundException('Workspace not found');
    if (workspace.getStatus() === WorkspaceStatus.ARCHIVED) throw new ConflictException('Archived workspaces cannot be modified');
    const actor = await this.members.findByWorkspaceAndUser(input.workspaceId, input.actorId);
    if (!actor || ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(actor.getRole())) throw new ForbiddenException('Insufficient workspace permissions');
    const target = await this.members.findByWorkspaceAndUser(input.workspaceId, input.userId);
    if (!target) throw new NotFoundException('Workspace member not found');
    if (target.getRole() === WorkspaceRole.OWNER) throw new ForbiddenException('Owner membership cannot be modified');
    if (input.role === WorkspaceRole.OWNER) throw new ForbiddenException('Owner role cannot be assigned through member management');
    if (input.role === WorkspaceRole.ADMIN && actor.getRole() !== WorkspaceRole.OWNER) throw new ForbiddenException('Only the owner can promote members to admin');
    target.changeRole(input.role);
    return this.members.save(target);
  }
}
