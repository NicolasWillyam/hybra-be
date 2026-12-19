import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import {
  PROJECT_MEMBER_REPOSITORY,
  type ProjectMemberRepository,
} from '../../domain/repositories/project-member.repository';
import { ProjectRole } from '../../domain/enums/project-role.enum';

@Injectable()
export class UpdateProjectMemberUseCase {
  constructor(
    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,
  ) {}

  async execute(input: {
    projectId: string;
    userId: string;
    role: ProjectRole;
  }) {
    const member = await this.memberRepository.findByProjectAndUser(
      input.projectId,
      input.userId,
    );

    if (!member) {
      throw new NotFoundError('Project member not found.');
    }

    member.changeRole(input.role);

    return {
      member: await this.memberRepository.save(member),
    };
  }
}
