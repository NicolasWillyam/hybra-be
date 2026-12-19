import { ProjectRole } from '../enums/project-role.enum';

export interface ProjectMemberProps {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  createdAt: Date;
  updatedAt: Date;
}

export class ProjectMember {
  private constructor(private props: ProjectMemberProps) {}

  static create(
    props: Omit<ProjectMemberProps, 'createdAt' | 'updatedAt'>,
  ): ProjectMember {
    const now = new Date();

    return new ProjectMember({
      ...props,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ProjectMemberProps): ProjectMember {
    return new ProjectMember(props);
  }

  getId(): string {
    return this.props.id;
  }

  getProjectId(): string {
    return this.props.projectId;
  }

  getUserId(): string {
    return this.props.userId;
  }

  getRole(): ProjectRole {
    return this.props.role;
  }

  getCreatedAt(): Date {
    return this.props.createdAt;
  }

  getUpdatedAt(): Date {
    return this.props.updatedAt;
  }

  changeRole(role: ProjectRole): void {
    this.props.role = role;
    this.props.updatedAt = new Date();
  }
}
