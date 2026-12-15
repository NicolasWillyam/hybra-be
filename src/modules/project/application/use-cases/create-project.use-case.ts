import { ConflictError } from '../../../../shared/application/errors/conflict.error';
import { Injectable, Inject } from '@nestjs/common';

import { Project } from '../../domain/entities/project.entity';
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
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

import { ProjectKeyGeneratorService } from '../services/project-key-generator.service';
import {
  DefaultAssignee,
  ProjectAccessLevel,
  ProjectStyle,
  ProjectTemplateKey,
  ProjectTypeKey,
} from '../../presentation/http/dtos/create-project.dto';

@Injectable()
export class CreateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,

    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    private readonly projectKeyGenerator: ProjectKeyGeneratorService,
  ) {}

  async execute(input: {
    key?: string;
    name: string;
    description?: string;
    projectTypeKey: ProjectTypeKey;
    style: ProjectStyle;
    templateKey: ProjectTemplateKey;
    accessLevel: ProjectAccessLevel;
    defaultAssignee: DefaultAssignee;
    leadId?: string;
    url?: string;
    avatarUrl?: string;
    creatorId: string;
  }): Promise<{ project: Project }> {
    const key = input.key?.trim()
      ? input.key.trim().toUpperCase()
      : await this.projectKeyGenerator.generate(input.name);

    console.log(key);

    if (await this.projectRepository.existsByKey(key)) {
      throw new ConflictError('Project key already exists.');
    }

    const project = Project.create({
      id: this.idGenerator.generate(),
      key,
      name: input.name,
      description: input.description,
      projectTypeKey: input.projectTypeKey,
      style: input.style,
      templateKey: input.templateKey,
      accessLevel: input.accessLevel,
      defaultAssignee: input.defaultAssignee,
      leadId: input.leadId ?? input.creatorId,
      url: input.url,
      avatarUrl: input.avatarUrl,
    });

    console.log(project);

    try {
      await this.projectRepository.save(project);
    } catch (error) {
      console.log(error);
    }

    const savedProject = await this.projectRepository.save(project);

    const member = ProjectMember.create({
      id: this.idGenerator.generate(),
      projectId: savedProject.getId(),
      userId: input.creatorId,
      role: ProjectRole.ADMIN,
    });

    console.log(member);

    try {
      await this.memberRepository.save(member);
    } catch (error) {
      console.log(error);
    }

    await this.memberRepository.save(member);

    console.log('savedProject :', savedProject);

    return { project: savedProject };
  }
}
