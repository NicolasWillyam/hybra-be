import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProjectAuthorizationService } from './project-authorization.service';
import { ProjectRole } from '../../domain/enums/project-role.enum';
import { WorkspaceStatus } from '../../../workspace/domain/enums/workspace-status.enum';
import { ProjectStatus } from '../../domain/enums/project-status.enum';

describe('ProjectAuthorizationService', () => {
  const project = { getWorkspaceId: () => 'workspace-id', getStatus: () => ProjectStatus.ACTIVE };
  const member = { getRole: () => ProjectRole.DEVELOPER };
  const projects = { findById: jest.fn() };
  const workspaceMembers = { findByWorkspaceAndUser: jest.fn() };
  const workspaces = { findById: jest.fn() };
  const projectMembers = { findByProjectAndUser: jest.fn() };
  let service: ProjectAuthorizationService;

  beforeEach(() => {
    jest.clearAllMocks();
    projects.findById.mockResolvedValue(project);
    workspaces.findById.mockResolvedValue({ getStatus: () => WorkspaceStatus.ACTIVE });
    workspaceMembers.findByWorkspaceAndUser.mockResolvedValue({});
    projectMembers.findByProjectAndUser.mockResolvedValue(member);
    service = new ProjectAuthorizationService(
      projectMembers as never,
      projects as never,
      workspaceMembers as never,
      workspaces as never,
    );
  });

  it('requires membership in both the project and its workspace', async () => {
    workspaceMembers.findByWorkspaceAndUser.mockResolvedValue(null);
    await expect(service.assertMember('project-id', 'user-id')).rejects.toBeInstanceOf(ForbiddenException);

    workspaceMembers.findByWorkspaceAndUser.mockResolvedValue({});
    projectMembers.findByProjectAndUser.mockResolvedValue(null);
    await expect(service.assertMember('project-id', 'user-id')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('conceals projects without an assigned workspace', async () => {
    projects.findById.mockResolvedValue({ getWorkspaceId: () => '' });
    await expect(service.assertMember('project-id', 'user-id')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('blocks project and child-resource access when the workspace is archived', async () => {
    workspaces.findById.mockResolvedValue({ getStatus: () => WorkspaceStatus.ARCHIVED });
    await expect(service.assertMember('project-id', 'user-id')).rejects.toBeInstanceOf(ConflictException);
    expect(workspaceMembers.findByWorkspaceAndUser).not.toHaveBeenCalled();
  });

  it('blocks writes on archived Projects while preserving an explicit restore authorization path', async () => {
    projectMembers.findByProjectAndUser.mockResolvedValue({ getRole: () => ProjectRole.ADMIN });
    projects.findById.mockResolvedValue({
      getWorkspaceId: () => 'workspace-id',
      getStatus: () => ProjectStatus.ARCHIVED,
    });
    await expect(service.assertCanEdit('project-id', 'user-id')).rejects.toBeInstanceOf(ConflictException);
    await expect(service.assertAdmin('project-id', 'user-id')).rejects.toBeInstanceOf(ConflictException);
    await expect(service.assertAdmin('project-id', 'user-id', true)).resolves.toBeUndefined();
  });

  it('retains project role checks after workspace membership is verified', async () => {
    await expect(service.assertCanEdit('project-id', 'user-id')).resolves.toBeUndefined();
    expect(workspaceMembers.findByWorkspaceAndUser).toHaveBeenCalledWith('workspace-id', 'user-id');
    expect(projectMembers.findByProjectAndUser).toHaveBeenCalledWith('project-id', 'user-id');
  });
});
