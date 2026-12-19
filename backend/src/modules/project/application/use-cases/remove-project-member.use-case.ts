import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import {
  PROJECT_MEMBER_REPOSITORY,
  type ProjectMemberRepository,
} from '../../domain/repositories/project-member.repository';

@Injectable()
export class RemoveProjectMemberUseCase {
  constructor(
    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,
  ) {}

  async execute(projectId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findByProjectAndUser(
      projectId,
      userId,
    );

    if (!member) {
      throw new NotFoundError('Project member not found.');
    }

    await this.memberRepository.delete(member.getId());
  }
}
