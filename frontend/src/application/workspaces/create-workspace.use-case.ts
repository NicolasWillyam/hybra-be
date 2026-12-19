import type { WorkspaceRepository } from "@/domain/repositories/workspace.repository";

export class CreateWorkspaceUseCase {
  constructor(private readonly repository: WorkspaceRepository) {}

  execute(input: { name: string }) {
    return this.repository.create(input);
  }
}
