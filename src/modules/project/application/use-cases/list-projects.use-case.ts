import { Inject, Injectable } from '@nestjs/common';

import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';
import { ProjectStatus } from '../../domain/enums/project-status.enum';

@Injectable()
export class ListProjectsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
  ) {}

  async execute(input: {
    offset: number;
    limit: number;
    search?: string;
    status?: ProjectStatus;
    userId?: string;
  }) {
    return this.projectRepository.findMany(input);
  }
}
