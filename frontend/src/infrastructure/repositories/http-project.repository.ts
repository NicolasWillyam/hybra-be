import type { Project } from "@/domain/entities/project.entity";
import type {
  ProjectListOptions,
  ProjectPage,
  ProjectRepository,
} from "@/domain/repositories/project.repository";
import type { HttpClient } from "@/infrastructure/http/http-client";
import {
  ProjectMapper,
  type ProjectApiItem,
  type ProjectListApiResponse,
} from "@/infrastructure/mappers/project.mapper";

export class HttpProjectRepository implements ProjectRepository {
  constructor(private readonly http: HttpClient) {}

  async getProjects(options: ProjectListOptions = {}): Promise<ProjectPage> {
    const response = await this.http.get<ProjectListApiResponse>("/projects", {
      params: {
        offset: options.offset ?? 0,
        limit: options.limit ?? 20,
        search: options.search?.trim() || undefined,
      },
    });
    return {
      items: ProjectMapper.toDomainList(response),
      total: response.total,
    };
  }

  async getProjectById(id: string): Promise<Project> {
    const response = await this.http.get<ProjectApiItem>(`/projects/${id}`);
    return ProjectMapper.toDomain(response);
  }
}
