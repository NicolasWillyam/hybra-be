import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';
import { ProjectAuthorizationService } from '../services/project-authorization.service';

@Injectable()
export class UpdateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
    private readonly projectAuthorization: ProjectAuthorizationService,
  ) {}

  async execute(
    id: string,
    input: {
      name?: string;
      description?: string | null;
      projectTypeKey?: import('../../presentation/http/dtos/create-project.dto').ProjectTypeKey;
      leadId?: string | null;
      url?: string | null;
      avatarUrl?: string | null;
    },
  ) {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found.');
    }

    if (input.leadId) {
      await this.projectAuthorization.assertMember(id, input.leadId);
    }

    project.update(input);

    return {
      project: await this.projectRepository.save(project),
    };
  }
}
