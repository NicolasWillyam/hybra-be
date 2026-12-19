import type { WorkspaceRepository } from "@/domain/repositories/workspace.repository";

export class ArchiveWorkspaceUseCase {
  constructor(private readonly repository: WorkspaceRepository) {}

  execute(workspaceId: string) {
    return this.repository.archive(workspaceId);
  }
}
