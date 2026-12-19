import { Repository } from 'typeorm';

import { Project } from '../../../domain/entities/project.entity';
import { ProjectStatus } from '../../../domain/enums/project-status.enum';
import { ProjectRepository } from '../../../domain/repositories/project.repository';
import { ProjectOrmEntity } from '../entities/project.orm-entity';
import { ProjectMapper } from '../mappers/project.mapper';
import { ProjectMemberMapper } from '../mappers/project-member.mapper';
import { ProjectMemberOrmEntity } from '../entities/project-member.orm-entity';

export class ProjectRepositoryImpl implements ProjectRepository {
  constructor(private readonly repository: Repository<ProjectOrmEntity>) {}

  async findById(id: string): Promise<Project | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? ProjectMapper.toDomain(entity) : null;
  }

  async findByKey(key: string): Promise<Project | null> {
    const entity = await this.repository.findOne({ where: { key } });
    return entity ? ProjectMapper.toDomain(entity) : null;
  }

  async findMany(input: {
    offset: number;
    limit: number;
    search?: string;
    status?: ProjectStatus;
    userId?: string;
  }): Promise<{ items: Project[]; total: number }> {
    const query = this.repository
      .createQueryBuilder('project')
      .orderBy('project.createdAt', 'DESC')
      .skip(input.offset)
      .take(input.limit);

    if (input.search) {
      query.andWhere(
        '(LOWER(project.name) LIKE LOWER(:search) OR LOWER(project.key) LIKE LOWER(:search))',
        { search: `%${input.search}%` },
      );
    }

    if (input.status) {
      query.andWhere('project.status = :status', {
        status: input.status,
      });
    }

    if (input.userId) {
      query.innerJoin(
        'project_members',
        'member',
        'member.project_id = project.id AND member.user_id = :userId',
        { userId: input.userId },
      );
      query.innerJoin(
        'workspace_members',
        'workspace_member',
        'workspace_member.workspace_id = project.workspace_id AND workspace_member.user_id = :userId',
        { userId: input.userId },
      );
    }

    const [entities, total] = await query.getManyAndCount();

    return {
      items: entities.map(ProjectMapper.toDomain),
      total,
    };
  }

  async existsByKey(key: string): Promise<boolean> {
    return (await this.repository.count({ where: { key } })) > 0;
  }

  async existsByWorkspaceAndKey(workspaceId: string, key: string): Promise<boolean> {
    return (await this.repository.count({ where: { workspaceId, key } })) > 0;
  }

  async save(project: Project): Promise<Project> {
    const entity = ProjectMapper.toOrm(project);
    const saved = await this.repository.save(entity);
    return ProjectMapper.toDomain(saved);
  }

  async saveWithCreator(project: Project, creator: import('../../../domain/entities/project-member.entity').ProjectMember): Promise<Project> {
    return this.repository.manager.transaction(async (manager) => {
      const projects = manager.getRepository(ProjectOrmEntity);
      const members = manager.getRepository(ProjectMemberOrmEntity);
      const saved = await projects.save(ProjectMapper.toOrm(project));
      await members.save(ProjectMemberMapper.toOrm(creator));
      return ProjectMapper.toDomain(saved);
    });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
