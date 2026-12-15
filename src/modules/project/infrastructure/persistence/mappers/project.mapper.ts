import { Project } from '../../../domain/entities/project.entity';
import { ProjectOrmEntity } from '../entities/project.orm-entity';

export class ProjectMapper {
  static toDomain(entity: ProjectOrmEntity): Project {
    return Project.reconstitute({
      id: entity.id,
      key: entity.key,
      name: entity.name,
      description: entity.description,
      projectType: entity.projectType,
      leadId: entity.leadId,
      url: entity.url,
      avatarUrl: entity.avatarUrl,
      status: entity.status,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toOrm(domain: Project): ProjectOrmEntity {
    const entity = new ProjectOrmEntity();

    entity.id = domain.getId();
    entity.key = domain.getKey();
    entity.name = domain.getName();
    entity.description = domain.getDescription() ?? null;
    entity.projectType = domain.getProjectType();
    entity.leadId = domain.getLeadId() ?? null;
    entity.url = domain.getUrl() ?? null;
    entity.avatarUrl = domain.getAvatarUrl() ?? null;
    entity.status = domain.getStatus();

    return entity;
  }
}
