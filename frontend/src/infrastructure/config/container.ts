import { GetCurrentUserUseCase } from "@/application/auth/get-current-user.use-case";
import { LoginUseCase } from "@/application/auth/login.use-case";
import { LogoutUseCase } from "@/application/auth/logout.use-case";
import { CalculateProjectProgressUseCase } from "@/application/projects/calculate-project-progress.use-case";
import { GetProjectsUseCase } from "@/application/projects/get-projects.use-case";
import { CheckPermissionUseCase } from "@/application/rbac/check-permission.use-case";
import { AssignTaskUseCase } from "@/application/tasks/assign-task.use-case";
import { CreateTaskUseCase } from "@/application/tasks/create-task.use-case";
import { FilterTasksUseCase } from "@/application/tasks/filter-tasks.use-case";
import { MoveTaskStatusUseCase } from "@/application/tasks/move-task-status.use-case";
import { ListAssigneesUseCase } from "@/application/users/list-assignees.use-case";
import { UpdateProfileUseCase } from "@/application/users/update-profile.use-case";
import { httpClient } from "../http/http-client";
import { attachTokenRefreshInterceptor } from "../http/token-refresh.interceptor";
import { HttpAuditLogRepository } from "../repositories/http-audit-log.repository";
import { HttpAuthRepository } from "../repositories/http-auth.repository";
import { HttpProjectRepository } from "../repositories/http-project.repository";
import { HttpRbacRepository } from "../repositories/http-rbac.repository";
import { HttpSecurityRepository } from "../repositories/http-security.repository";
import { HttpTaskRepository } from "../repositories/http-task.repository";
import { HttpUserRepository } from "../repositories/http-user.repository";
import { RequestRegisterOtpUseCase } from "@/application/auth/request-register-otp.use-case";
import { VerifyRegisterOtpUseCase } from "@/application/auth/verify-register-otp.use-case";
import { ResendRegisterOtpUseCase } from "@/application/auth/resend-register-otp.use-case";
import { CompleteRegistrationUseCase } from "@/application/auth/complete-register-otp.use-case";
import { ArchiveWorkspaceUseCase } from "@/application/workspaces/archive-workspace.use-case";
import { CreateWorkspaceUseCase } from "@/application/workspaces/create-workspace.use-case";
import { GetWorkspaceUseCase } from "@/application/workspaces/get-workspace.use-case";
import { ListWorkspacesUseCase } from "@/application/workspaces/list-workspaces.use-case";
import { UpdateWorkspaceUseCase } from "@/application/workspaces/update-workspace.use-case";
import { HttpWorkspaceRepository } from "../repositories/http-workspace.repository";

const authRepository = new HttpAuthRepository(httpClient);
const userRepository = new HttpUserRepository();
const rbacRepository = new HttpRbacRepository(httpClient);
const securityRepository = new HttpSecurityRepository(httpClient);
const auditLogRepository = new HttpAuditLogRepository(httpClient);
const projectRepository = new HttpProjectRepository(httpClient);
const workspaceRepository = new HttpWorkspaceRepository(httpClient);
const taskRepository = new HttpTaskRepository(httpClient, true);

attachTokenRefreshInterceptor(httpClient, async () => {
  try {
    const tokens = await authRepository.refresh();
    return tokens.accessToken;
  } catch {
    return null;
  }
});

export const container = {
  httpClient,
  repositories: {
    auth: authRepository,
    user: userRepository,
    rbac: rbacRepository,
    security: securityRepository,
    auditLog: auditLogRepository,
    project: projectRepository,
    workspace: workspaceRepository,
    task: taskRepository,
  },
  useCases: {
    login: new LoginUseCase(authRepository),
    logout: new LogoutUseCase(authRepository),
    getCurrentUser: new GetCurrentUserUseCase(authRepository),
    listAssignees: new ListAssigneesUseCase(userRepository),
    updateProfile: new UpdateProfileUseCase(userRepository),
    checkPermission: new CheckPermissionUseCase(),
    getProjects: new GetProjectsUseCase(projectRepository),
    listWorkspaces: new ListWorkspacesUseCase(workspaceRepository),
    getWorkspace: new GetWorkspaceUseCase(workspaceRepository),
    createWorkspace: new CreateWorkspaceUseCase(workspaceRepository),
    updateWorkspace: new UpdateWorkspaceUseCase(workspaceRepository),
    archiveWorkspace: new ArchiveWorkspaceUseCase(workspaceRepository),
    calculateProjectProgress: new CalculateProjectProgressUseCase(),
    createTask: new CreateTaskUseCase(taskRepository),
    assignTask: new AssignTaskUseCase(taskRepository),
    moveTaskStatus: new MoveTaskStatusUseCase(taskRepository),
    filterTasks: new FilterTasksUseCase(),
    getBoardColumns: new FilterTasksUseCase(), // TODO
    saveBoardColumns: new FilterTasksUseCase(), // TODO
  },
  requestRegisterOtpUseCase: new RequestRegisterOtpUseCase(authRepository),
  verifyRegisterOtpUseCase: new VerifyRegisterOtpUseCase(authRepository),
  resendRegisterOtpUseCase: new ResendRegisterOtpUseCase(authRepository),
  completeRegistrationUseCase: new CompleteRegistrationUseCase(authRepository),
} as const;
