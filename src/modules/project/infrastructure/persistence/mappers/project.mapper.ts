import { Project } from '../../../domain/entities/project.entity';
import { ProjectOrmEntity } from '../entities/project.orm-entity';

export class ProjectMapper {
  static toDomain(entity: ProjectOrmEntity): Project {
    return Project.reconstitute({
      id: entity.id,
      workspaceId: entity.workspaceId ?? '',
      key: entity.key,
      name: entity.name,
      description: entity.description,

      projectTypeKey: entity.projectTypeKey,
      style: entity.style,
      templateKey: entity.templateKey,
      accessLevel: entity.accessLevel,
      defaultAssignee: entity.defaultAssignee,

      leadId: entity.leadId,
      url: entity.url,
      avatarUrl: entity.avatarUrl,

      status: entity.status,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toOrm(project: Project): ProjectOrmEntity {
    const entity = new ProjectOrmEntity();

    entity.id = project.getId();
    entity.workspaceId = project.getWorkspaceId();
    entity.key = project.getKey();
    entity.name = project.getName();
    entity.description = project.getDescription() ?? null;

    entity.projectTypeKey = project.getProjectTypeKey();
    entity.style = project.getStyle();
    entity.templateKey = project.getTemplateKey();
    entity.accessLevel = project.getAccessLevel();
    entity.defaultAssignee = project.getDefaultAssignee();

    entity.leadId = project.getLeadId() ?? null;
    entity.url = project.getUrl() ?? null;
    entity.avatarUrl = project.getAvatarUrl() ?? null;

    entity.status = project.getStatus();

    return entity;
  }
}
