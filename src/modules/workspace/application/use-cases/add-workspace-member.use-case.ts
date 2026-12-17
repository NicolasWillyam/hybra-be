import { ConflictException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ID_GENERATOR, type IdGenerator } from '../../../../shared/application/ports/id-generator.port';
import { WorkspaceMember } from '../../domain/entities/workspace-member.entity';
import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';
import { WorkspaceStatus } from '../../domain/enums/workspace-status.enum';
import { WORKSPACE_REPOSITORY, type WorkspaceRepository } from '../../domain/repositories/workspace.repository';
import { WORKSPACE_MEMBER_REPOSITORY, type WorkspaceMemberRepository } from '../../domain/repositories/workspace-member.repository';

@Injectable()
export class AddWorkspaceMemberUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaces: WorkspaceRepository,
    @Inject(WORKSPACE_MEMBER_REPOSITORY) private readonly members: WorkspaceMemberRepository,
    @Inject(ID_GENERATOR) private readonly ids: IdGenerator,
  ) {}

  async execute(input: { workspaceId: string; actorId: string; userId: string; role?: WorkspaceRole }) {
    const workspace = await this.workspaces.findById(input.workspaceId);
    if (!workspace) throw new NotFoundException('Workspace not found');
    if (workspace.getStatus() === WorkspaceStatus.ARCHIVED) throw new ConflictException('Archived workspaces cannot be modified');
    const actor = await this.members.findByWorkspaceAndUser(input.workspaceId, input.actorId);
    if (!actor || ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(actor.getRole())) throw new ForbiddenException('Insufficient workspace permissions');
    const role = input.role ?? WorkspaceRole.MEMBER;
    if (role === WorkspaceRole.OWNER) throw new ForbiddenException('Owner role cannot be assigned through member management');
    if (role === WorkspaceRole.ADMIN && actor.getRole() !== WorkspaceRole.OWNER) throw new ForbiddenException('Only the owner can promote members to admin');
    if (await this.members.findByWorkspaceAndUser(input.workspaceId, input.userId)) throw new ConflictException('User is already a workspace member');
    return this.members.save(WorkspaceMember.create({ id: this.ids.generate(), workspaceId: input.workspaceId, userId: input.userId, role }));
  }
}
