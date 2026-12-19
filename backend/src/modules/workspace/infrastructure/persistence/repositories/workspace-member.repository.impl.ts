import { Repository } from 'typeorm';

import { WorkspaceMember } from '../../../domain/entities/workspace-member.entity';
import { WorkspaceMemberRepository } from '../../../domain/repositories/workspace-member.repository';
import { WorkspaceMemberOrmEntity } from '../entities/workspace-member.orm-entity';
import { WorkspaceMemberMapper } from '../mappers/workspace-member.mapper';

export class WorkspaceMemberRepositoryImpl implements WorkspaceMemberRepository {
  constructor(
    private readonly repository: Repository<WorkspaceMemberOrmEntity>,
  ) {}

  async findByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMember | null> {
    const entity = await this.repository.findOne({
      where: { workspaceId, userId },
    });

    return entity ? WorkspaceMemberMapper.toDomain(entity) : null;
  }

  async findManyByWorkspaceId(input: {
    workspaceId: string;
    offset: number;
    limit: number;
  }): Promise<{ items: WorkspaceMember[]; total: number }> {
    const [entities, total] = await this.repository.findAndCount({
      where: { workspaceId: input.workspaceId },
      order: { joinedAt: 'ASC' },
      skip: input.offset,
      take: input.limit,
    });

    return {
      items: entities.map(WorkspaceMemberMapper.toDomain),
      total,
    };
  }

  async save(member: WorkspaceMember): Promise<WorkspaceMember> {
    const entity = WorkspaceMemberMapper.toOrm(member);
    const saved = await this.repository.save(entity);
    return WorkspaceMemberMapper.toDomain(saved);
  }

  async delete(workspaceId: string, userId: string): Promise<void> {
    await this.repository.delete({ workspaceId, userId });
  }
}
