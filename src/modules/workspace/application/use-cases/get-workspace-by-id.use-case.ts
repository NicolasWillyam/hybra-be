import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  WORKSPACE_REPOSITORY,
  type WorkspaceRepository,
} from '../../domain/repositories/workspace.repository';

import {
  WORKSPACE_MEMBER_REPOSITORY,
  type WorkspaceMemberRepository,
} from '../../domain/repositories/workspace-member.repository';

@Injectable()
export class GetWorkspaceByIdUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY)
    private readonly workspaceRepository: WorkspaceRepository,

    @Inject(WORKSPACE_MEMBER_REPOSITORY)
    private readonly memberRepository: WorkspaceMemberRepository,
  ) {}

  async execute(input: { workspaceId: string; userId: string }) {
    const workspace = await this.workspaceRepository.findById(
      input.workspaceId,
    );

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    const member = await this.memberRepository.findByWorkspaceAndUser(
      input.workspaceId,
      input.userId,
    );

    if (!member) {
      throw new ForbiddenException('You are not a workspace member');
    }

    return workspace;
  }
}
