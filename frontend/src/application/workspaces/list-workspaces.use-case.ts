import type { WorkspaceRepository } from "@/domain/repositories/workspace.repository";

export class ListWorkspacesUseCase {
  constructor(private readonly repository: WorkspaceRepository) {}

  execute(input: { offset: number; limit: number }) {
    return this.repository.list(input);
  }
}
