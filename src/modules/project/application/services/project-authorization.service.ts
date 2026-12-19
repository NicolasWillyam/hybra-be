import { Inject, Injectable, ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';

import {
  PROJECT_MEMBER_REPOSITORY,
  type ProjectMemberRepository,
} from '../../domain/repositories/project-member.repository';

import { ProjectRole } from '../../domain/enums/project-role.enum';
import { PROJECT_REPOSITORY, type ProjectRepository } from '../../domain/repositories/project.repository';
import { ProjectStatus } from '../../domain/enums/project-status.enum';
import { WORKSPACE_MEMBER_REPOSITORY, type WorkspaceMemberRepository } from '../../../workspace/domain/repositories/workspace-member.repository';
import { WORKSPACE_REPOSITORY, type WorkspaceRepository } from '../../../workspace/domain/repositories/workspace.repository';
import { WorkspaceStatus } from '../../../workspace/domain/enums/workspace-status.enum';

@Injectable()
export class ProjectAuthorizationService {
  constructor(
    @Inject(PROJECT_MEMBER_REPOSITORY)
    private readonly memberRepository: ProjectMemberRepository,
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
    @Inject(WORKSPACE_MEMBER_REPOSITORY)
    private readonly workspaceMemberRepository: WorkspaceMemberRepository,
    @Inject(WORKSPACE_REPOSITORY)
    private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async getMemberRole(
    projectId: string,
    userId: string,
  ): Promise<ProjectRole | null> {
    const member = await this.memberRepository.findByProjectAndUser(
      projectId,
      userId,
    );

    return member?.getRole() ?? null;
  }

  private async assertWorkspaceMember(projectId: string, userId: string) {
    const project = await this.projectRepository.findById(projectId);
    if (!project) throw new NotFoundException('Project not found.');
    if (!project.getWorkspaceId()) throw new NotFoundException('Project not found.');
    const workspace = await this.workspaceRepository.findById(project.getWorkspaceId());
    if (!workspace) throw new NotFoundException('Project not found.');
    if (workspace.getStatus() === WorkspaceStatus.ARCHIVED) {
      throw new ConflictException('Resources in archived workspaces are unavailable.');
    }
    const membership = await this.workspaceMemberRepository.findByWorkspaceAndUser(
      project.getWorkspaceId(),
      userId,
    );
    if (!membership) throw new ForbiddenException('You are not a member of this workspace.');
    return project;
  }

  async assertMember(projectId: string, userId: string): Promise<void> {
    await this.assertWorkspaceMember(projectId, userId);
    const role = await this.getMemberRole(projectId, userId);

    if (!role) {
      throw new ForbiddenException('You are not a member of this project.');
    }
  }

  async assertAdmin(projectId: string, userId: string, allowArchived = false): Promise<void> {
    const project = await this.assertWorkspaceMember(projectId, userId);
    if (!allowArchived && project.getStatus() === ProjectStatus.ARCHIVED) {
      throw new ConflictException('Archived projects are read-only.');
    }
    const role = await this.getMemberRole(projectId, userId);

    if (role !== ProjectRole.ADMIN) {
      throw new ForbiddenException(
        'You do not have permission to manage this project.',
      );
    }
  }

  async assertCanEdit(projectId: string, userId: string): Promise<void> {
    const project = await this.assertWorkspaceMember(projectId, userId);
    if (project.getStatus() === ProjectStatus.ARCHIVED) {
      throw new ConflictException('Archived projects are read-only.');
    }
    const role = await this.getMemberRole(projectId, userId);

    if (role !== ProjectRole.ADMIN && role !== ProjectRole.DEVELOPER) {
      throw new ForbiddenException(
        'You do not have permission to edit this project.',
      );
    }
  }
}
