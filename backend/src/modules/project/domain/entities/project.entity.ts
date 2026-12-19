import {
  DefaultAssignee,
  ProjectAccessLevel,
  ProjectStyle,
  ProjectTemplateKey,
  ProjectTypeKey,
} from '../../presentation/http/dtos/create-project.dto';
import { ProjectStatus } from '../enums/project-status.enum';

export interface ProjectProps {
  id: string;
  workspaceId: string;
  key: string;
  name: string;
  description?: string | null;

  projectTypeKey: ProjectTypeKey;
  style: ProjectStyle;
  templateKey: ProjectTemplateKey;
  accessLevel: ProjectAccessLevel;
  defaultAssignee: DefaultAssignee;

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

  getWorkspaceId(): string {
    return this.props.workspaceId;
  }

  getKey(): string {
    return this.props.key;
  }

  getName(): string {
    return this.props.name;
  }

  getDescription(): string | null | undefined {
    return this.props.description;
  }

  getProjectType(): string {
    return this.props.projectTypeKey;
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

  getProjectTypeKey(): ProjectTypeKey {
    return this.props.projectTypeKey;
  }

  getStyle(): ProjectStyle {
    return this.props.style;
  }

  getTemplateKey(): ProjectTemplateKey {
    return this.props.templateKey;
  }

  getAccessLevel(): ProjectAccessLevel {
    return this.props.accessLevel;
  }

  getDefaultAssignee(): DefaultAssignee {
    return this.props.defaultAssignee;
  }

  update(input: {
    name?: string;
    description?: string | null;
    projectTypeKey?: ProjectTypeKey;
    style?: ProjectStyle;
    templateKey?: ProjectTemplateKey;
    accessLevel?: ProjectAccessLevel;
    defaultAssignee?: DefaultAssignee;
    leadId?: string | null;
    url?: string | null;
    avatarUrl?: string | null;
  }): void {
    if (input.name !== undefined) this.props.name = input.name;
    if (input.description !== undefined)
      this.props.description = input.description;

    if (input.leadId !== undefined) this.props.leadId = input.leadId;
    if (input.url !== undefined) this.props.url = input.url;
    if (input.avatarUrl !== undefined) this.props.avatarUrl = input.avatarUrl;

    if (input.projectTypeKey !== undefined) {
      this.props.projectTypeKey = input.projectTypeKey;
    }

    if (input.style !== undefined) {
      this.props.style = input.style;
    }

    if (input.templateKey !== undefined) {
      this.props.templateKey = input.templateKey;
    }

    if (input.accessLevel !== undefined) {
      this.props.accessLevel = input.accessLevel;
    }

    if (input.defaultAssignee !== undefined) {
      this.props.defaultAssignee = input.defaultAssignee;
    }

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
