import type {
  ProjectListOptions,
  ProjectRepository,
} from "@/domain/repositories/project.repository";

export class GetProjectsUseCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  execute(options?: ProjectListOptions) {
    return this.projectRepository.getProjects(options);
  }
}
