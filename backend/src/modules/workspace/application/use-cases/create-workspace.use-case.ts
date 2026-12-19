import { ConflictException, Inject, Injectable } from '@nestjs/common';

import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

import { Workspace } from '../../domain/entities/workspace.entity';
import { WorkspaceMember } from '../../domain/entities/workspace-member.entity';
import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';
import {
  WORKSPACE_REPOSITORY,
  type WorkspaceRepository,
} from '../../domain/repositories/workspace.repository';

@Injectable()
export class CreateWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY)
    private readonly workspaceRepository: WorkspaceRepository,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: { userId: string; name: string }) {
    const existing = await this.workspaceRepository.findByOwnerId(input.userId);

    if (existing) {
      throw new ConflictException('Personal workspace already exists');
    }

    const slug = `personal-${input.userId}`;

    if (await this.workspaceRepository.existsBySlug(slug)) {
      throw new ConflictException('Personal workspace already exists');
    }

    const workspace = Workspace.create({
      id: this.idGenerator.generate(),
      ownerId: input.userId,
      name: input.name.trim(),
      slug,
    });

    const ownerMember = WorkspaceMember.create({
      id: this.idGenerator.generate(),
      workspaceId: workspace.getId(),
      userId: input.userId,
      role: WorkspaceRole.OWNER,
    });

    let savedWorkspace;
    try {
      savedWorkspace = await this.workspaceRepository.saveWithOwner(
        workspace,
        ownerMember,
      );
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException('Personal workspace already exists');
      }
      throw error;
    }

    return savedWorkspace;
  }
}
