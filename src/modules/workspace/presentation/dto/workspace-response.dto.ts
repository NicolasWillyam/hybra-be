import { Workspace } from '../../domain/entities/workspace.entity';

export class WorkspaceResponseDto {
  static fromDomain(workspace: Workspace) {
    return {
      id: workspace.getId(),
      ownerId: workspace.getOwnerId(),
      name: workspace.getName(),
      slug: workspace.getSlug(),
      status: workspace.getStatus(),
      createdAt: workspace.getCreatedAt(),
      updatedAt: workspace.getUpdatedAt(),
    };
  }
}
