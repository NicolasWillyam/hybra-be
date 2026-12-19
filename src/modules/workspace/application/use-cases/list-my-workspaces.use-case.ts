import { Inject, Injectable } from '@nestjs/common';

import {
  WORKSPACE_REPOSITORY,
  type WorkspaceRepository,
} from '../../domain/repositories/workspace.repository';

import { WorkspaceStatus } from '../../domain/enums/workspace-status.enum';

@Injectable()
export class ListMyWorkspacesUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY)
    private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  execute(input: {
    userId: string;
    offset: number;
    limit: number;
    status?: WorkspaceStatus;
  }) {
    return this.workspaceRepository.findManyByUserId(input);
  }
}
