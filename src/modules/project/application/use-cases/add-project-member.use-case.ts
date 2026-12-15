import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import { ConflictError } from '../../../../shared/application/errors/conflict.error';

import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';
import {
  PROJECT_MEMBER_REPOSITORY,
  type ProjectMemberRepository,
} from '../../domain/repositories/project-member.repository';
import { ProjectMember } from '../../domain/entities/project-member.entity';
import { ProjectRole } from '../../domain/enums/project-role.enum';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../../user/domain/repositories/user.repository';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

@Injectable()
export class AddProjectMemberUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,

    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,

    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: {
    projectId: string;
    userId: string;
    role: ProjectRole;
  }) {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundError('Project not found.');
    }

    const user = await this.userRepository.findById(input.userId);

    if (!user) {
      throw new NotFoundError('User not found.');
    }

    const existing = await this.memberRepository.findByProjectAndUser(
      input.projectId,
      input.userId,
    );

    if (existing) {
      throw new ConflictError('User is already a project member.');
    }

    const member = ProjectMember.create({
      id: this.idGenerator.generate(),
      projectId: input.projectId,
      userId: input.userId,
      role: input.role,
    });

    return {
      member: await this.memberRepository.save(member),
    };
  }
}
