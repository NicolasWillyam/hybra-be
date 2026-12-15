import { ProjectStatus } from '../enums/project-status.enum';

export interface ProjectProps {
  id: string;
  key?: string;
  name: string;
  description?: string | null;
  projectType: string;
  leadId?: string | null;
  url?: string | null;
  avatarUrl?: string | null;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class Project {
  private constructor(private props: ProjectProps) {}

  static create(
    props: Omit<ProjectProps, 'createdAt' | 'updatedAt' | 'status'>,
  ): Project {
    const now = new Date();

    return new Project({
      ...props,
      status: ProjectStatus.ACTIVE,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ProjectProps): Project {
    return new Project(props);
  }

  getId(): string {
    return this.props.id;
  }

  getKey(): string | undefined {
    return this.props.key;
  }

  getName(): string {
    return this.props.name;
  }

  getDescription(): string | null | undefined {
    return this.props.description;
  }

  getProjectType(): string {
    return this.props.projectType;
  }

  getLeadId(): string | null | undefined {
    return this.props.leadId;
  }

  getUrl(): string | null | undefined {
    return this.props.url;
  }

  getAvatarUrl(): string | null | undefined {
    return this.props.avatarUrl;
  }

  getStatus(): ProjectStatus {
    return this.props.status;
  }

  getCreatedAt(): Date {
    return this.props.createdAt;
  }

  getUpdatedAt(): Date {
    return this.props.updatedAt;
  }

  update(input: {
    name?: string;
    description?: string | null;
    projectType?: string;
    leadId?: string | null;
    url?: string | null;
    avatarUrl?: string | null;
  }): void {
    if (input.name !== undefined) this.props.name = input.name;
    if (input.description !== undefined)
      this.props.description = input.description;
    if (input.projectType !== undefined)
      this.props.projectType = input.projectType;
    if (input.leadId !== undefined) this.props.leadId = input.leadId;
    if (input.url !== undefined) this.props.url = input.url;
    if (input.avatarUrl !== undefined) this.props.avatarUrl = input.avatarUrl;

    this.props.updatedAt = new Date();
  }

  archive(): void {
    this.props.status = ProjectStatus.ARCHIVED;
    this.props.updatedAt = new Date();
  }

  restore(): void {
    this.props.status = ProjectStatus.ACTIVE;
    this.props.updatedAt = new Date();
  }
}
