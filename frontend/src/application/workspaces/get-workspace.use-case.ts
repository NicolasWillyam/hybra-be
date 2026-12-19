import type { WorkspaceRepository } from "@/domain/repositories/workspace.repository";

export class GetWorkspaceUseCase {
  constructor(private readonly repository: WorkspaceRepository) {}

  execute(workspaceId: string) {
    return this.repository.getById(workspaceId);
  }
}
