import type { WorkspaceRepository } from "@/domain/repositories/workspace.repository";

export class UpdateWorkspaceUseCase {
  constructor(private readonly repository: WorkspaceRepository) {}

  execute(workspaceId: string, input: { name: string }) {
    return this.repository.update(workspaceId, input);
  }
}
