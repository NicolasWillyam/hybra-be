import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';
import { WorkspaceStatus } from '../../domain/enums/workspace-status.enum';
import { ConflictException } from '@nestjs/common';
import {
  WORKSPACE_REPOSITORY,
  type WorkspaceRepository,
} from '../../domain/repositories/workspace.repository';
import {
  WORKSPACE_MEMBER_REPOSITORY,
  type WorkspaceMemberRepository,
} from '../../domain/repositories/workspace-member.repository';

@Injectable()
export class UpdateWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY)
    private readonly workspaceRepository: WorkspaceRepository,

    @Inject(WORKSPACE_MEMBER_REPOSITORY)
    private readonly memberRepository: WorkspaceMemberRepository,
  ) {}

  async execute(input: { workspaceId: string; userId: string; name?: string }) {
    const workspace = await this.workspaceRepository.findById(
      input.workspaceId,
    );

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    if (workspace.getStatus() === WorkspaceStatus.ARCHIVED) {
      throw new ConflictException('Archived workspaces cannot be modified');
    }

    const member = await this.memberRepository.findByWorkspaceAndUser(
      input.workspaceId,
      input.userId,
    );

    if (
      !member ||
      ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(member.getRole())
    ) {
      throw new ForbiddenException('Insufficient workspace permissions');
    }

    if (input.name !== undefined) workspace.updateName(input.name);

    return this.workspaceRepository.save(workspace);
  }
}
