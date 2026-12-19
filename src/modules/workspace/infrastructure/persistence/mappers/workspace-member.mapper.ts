import { WorkspaceMember } from '../../../domain/entities/workspace-member.entity';
import { WorkspaceMemberOrmEntity } from '../entities/workspace-member.orm-entity';

export class WorkspaceMemberMapper {
  static toDomain(entity: WorkspaceMemberOrmEntity): WorkspaceMember {
    return WorkspaceMember.reconstitute({
      id: entity.id,
      workspaceId: entity.workspaceId,
      userId: entity.userId,
      role: entity.role,
      joinedAt: entity.joinedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toOrm(member: WorkspaceMember): WorkspaceMemberOrmEntity {
    const entity = new WorkspaceMemberOrmEntity();

    entity.id = member.getId();
    entity.workspaceId = member.getWorkspaceId();
    entity.userId = member.getUserId();
    entity.role = member.getRole();
    entity.joinedAt = member.getJoinedAt() ?? new Date();

    return entity;
  }
}
