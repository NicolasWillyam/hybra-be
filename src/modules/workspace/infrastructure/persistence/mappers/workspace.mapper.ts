import { Workspace } from '../../../domain/entities/workspace.entity';
import { WorkspaceOrmEntity } from '../entities/workspace.orm-entity';

export class WorkspaceMapper {
  static toDomain(entity: WorkspaceOrmEntity): Workspace {
    return Workspace.reconstitute({
      id: entity.id,
      ownerId: entity.ownerId,
      name: entity.name,
      slug: entity.slug,
      status: entity.status,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toOrm(workspace: Workspace): WorkspaceOrmEntity {
    const entity = new WorkspaceOrmEntity();

    entity.id = workspace.getId();
    entity.ownerId = workspace.getOwnerId();
    entity.name = workspace.getName();
    entity.slug = workspace.getSlug();
    entity.status = workspace.getStatus();

    return entity;
  }
}
