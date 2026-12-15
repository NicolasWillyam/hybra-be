import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';

@Injectable()
export class UpdateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
  ) {}

  async execute(
    id: string,
    input: {
      name?: string;
      description?: string | null;
      projectType?: string;
      leadId?: string | null;
      url?: string | null;
      avatarUrl?: string | null;
    },
  ) {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found.');
    }

    project.update(input);

    return {
      project: await this.projectRepository.save(project),
    };
  }
}
