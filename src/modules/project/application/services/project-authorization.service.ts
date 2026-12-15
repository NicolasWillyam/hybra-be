import { Inject, Injectable, ForbiddenException } from '@nestjs/common';

import {
  PROJECT_MEMBER_REPOSITORY,
  type ProjectMemberRepository,
} from '../../domain/repositories/project-member.repository';

import { ProjectRole } from '../../domain/enums/project-role.enum';

@Injectable()
export class ProjectAuthorizationService {
  constructor(
    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,
  ) {}

  async getMemberRole(
    projectId: string,
    userId: string,
  ): Promise<ProjectRole | null> {
    const member = await this.memberRepository.findByProjectAndUser(
      projectId,
      userId,
    );

    return member?.getRole() ?? null;
  }

  async assertMember(projectId: string, userId: string): Promise<void> {
    const role = await this.getMemberRole(projectId, userId);

    if (!role) {
      throw new ForbiddenException('You are not a member of this project.');
    }
  }

  async assertAdmin(projectId: string, userId: string): Promise<void> {
    const role = await this.getMemberRole(projectId, userId);

    if (role !== ProjectRole.ADMIN) {
      throw new ForbiddenException(
        'You do not have permission to manage this project.',
      );
    }
  }

  async assertCanEdit(projectId: string, userId: string): Promise<void> {
    const role = await this.getMemberRole(projectId, userId);

    if (role !== ProjectRole.ADMIN && role !== ProjectRole.DEVELOPER) {
      throw new ForbiddenException(
        'You do not have permission to edit this project.',
      );
    }
  }
}
