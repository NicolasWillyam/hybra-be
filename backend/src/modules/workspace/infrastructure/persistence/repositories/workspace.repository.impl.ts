import { Repository } from 'typeorm';

import { Workspace } from '../../../domain/entities/workspace.entity';
import { WorkspaceMember } from '../../../domain/entities/workspace-member.entity';
import { WorkspaceStatus } from '../../../domain/enums/workspace-status.enum';
import { WorkspaceRepository } from '../../../domain/repositories/workspace.repository';
import { WorkspaceOrmEntity } from '../entities/workspace.orm-entity';
import { WorkspaceMapper } from '../mappers/workspace.mapper';
import { WorkspaceMemberMapper } from '../mappers/workspace-member.mapper';
import { WorkspaceMemberOrmEntity } from '../entities/workspace-member.orm-entity';

export class WorkspaceRepositoryImpl implements WorkspaceRepository {
  constructor(private readonly repository: Repository<WorkspaceOrmEntity>) {}

  async findById(id: string): Promise<Workspace | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? WorkspaceMapper.toDomain(entity) : null;
  }

  async findByOwnerId(ownerId: string): Promise<Workspace | null> {
    const entity = await this.repository.findOne({ where: { ownerId } });
    return entity ? WorkspaceMapper.toDomain(entity) : null;
  }

  async findBySlug(slug: string): Promise<Workspace | null> {
    const entity = await this.repository.findOne({ where: { slug } });
    return entity ? WorkspaceMapper.toDomain(entity) : null;
  }

  async findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
    status?: WorkspaceStatus;
  }): Promise<{ items: Workspace[]; total: number }> {
    const query = this.repository
      .createQueryBuilder('workspace')
      .innerJoin(
        'workspace_members',
        'member',
        'member.workspace_id = workspace.id AND member.user_id = :userId',
        { userId: input.userId },
      )
      .orderBy('workspace.createdAt', 'DESC')
      .skip(input.offset)
      .take(input.limit);

    if (input.status) {
      query.andWhere('workspace.status = :status', {
        status: input.status,
      });
    }

    const [entities, total] = await query.getManyAndCount();

    return {
      items: entities.map(WorkspaceMapper.toDomain),
      total,
    };
  }

  async existsBySlug(slug: string): Promise<boolean> {
    return (await this.repository.count({ where: { slug } })) > 0;
  }

  async save(workspace: Workspace): Promise<Workspace> {
    const entity = WorkspaceMapper.toOrm(workspace);
    const saved = await this.repository.save(entity);
    return WorkspaceMapper.toDomain(saved);
  }

  async saveWithOwner(workspace: Workspace, owner: WorkspaceMember): Promise<Workspace> {
    return this.repository.manager.transaction(async (manager) => {
      const saved = await manager.getRepository(WorkspaceOrmEntity).save(
        WorkspaceMapper.toOrm(workspace),
      );
      await manager.getRepository(WorkspaceMemberOrmEntity).save(
        WorkspaceMemberMapper.toOrm(owner),
      );
      return WorkspaceMapper.toDomain(saved);
    });
  }
}
