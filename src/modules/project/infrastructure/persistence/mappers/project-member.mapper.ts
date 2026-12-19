import { ProjectMember } from '../../../domain/entities/project-member.entity';
import { ProjectMemberOrmEntity } from '../entities/project-member.orm-entity';

export class ProjectMemberMapper {
  static toDomain(entity: ProjectMemberOrmEntity): ProjectMember {
    return ProjectMember.reconstitute({
      id: entity.id,
      projectId: entity.projectId,
      userId: entity.userId,
      role: entity.role,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toOrm(domain: ProjectMember): ProjectMemberOrmEntity {
    const entity = new ProjectMemberOrmEntity();

    entity.id = domain.getId();
    entity.projectId = domain.getProjectId();
    entity.userId = domain.getUserId();
    entity.role = domain.getRole();

    return entity;
  }
}
