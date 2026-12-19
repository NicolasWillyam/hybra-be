import { Inject, Injectable } from '@nestjs/common';

import { NotFoundError } from '../../../../shared/application/errors/not-found.error';
import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';

@Injectable()
export class ArchiveProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found.');
    }

    project.archive();

    await this.projectRepository.save(project);
  }
}
