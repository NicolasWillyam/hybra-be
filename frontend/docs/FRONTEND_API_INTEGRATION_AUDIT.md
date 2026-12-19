# Frontend API Integration Audit

**Audit date:** 2026-12-18  
**Frontend:** Next.js App Router, React, TypeScript strict.  
**Backend contract:** live OpenAPI 3.0.0 from Swagger UI embedded spec at http://localhost:3001/docs (the common /api-json and /openapi.json candidates return 404).

The current root [API contract summary](../../docs/HYBRA_API_CONTRACTS.md) and [integration audit](../../docs/HYBRA_API_INTEGRATION_AUDIT.md) include later Phase 5 execution evidence. This file remains the detailed inventory captured on its audit date; recheck current Swagger and source before relying on any individual response schema.

## 1. Current frontend architecture

- **Framework:** Next.js 16.5.1, React 19.3.1, TypeScript strict mode.
- **Routing:** App Router under `src/app`, with `(auth)` and `(dashboard)` route groups. Root layout wraps all routes in client AuthProvider, QueryProvider, and RouteTransitionProvider.
- **Folders:** routes in `app`; entities/repository interfaces in `domain`; use cases in `application`; HTTP/repository/mappers in `infrastructure`; hooks/providers/views in `presentation`; shared types/constants/utils in `shared`.
- **State/data:** React context and local component state with custom repositories/use cases. QueryProvider is currently a pass-through; no query/cache library is installed.
- **Styling:** Tailwind CSS 4, `globals.css`, shadcn-generated tokens, utility classes, Geist font. Primitives draw from `@base-ui/react` and Radix.
- **UI:** `src/components/ui` and `src/presentation/components/ui` both contain Button/Input/Badge/Separator primitives. Feature components live under presentation auth, board, layout, onboarding, projects, settings, task, and workspace folders.
- **Routes present:** login, register, forgot password, onboarding; dashboard home, work list, projects, project board/list/settings; profile/security/access-control/audit-log settings. No dedicated workspace, sprint, issue detail, sessions/devices, or API-key routes were found.
- **Existing HYBRA shell:** dashboard layout has a responsive header, project sidebar, search shortcut, account menu, help/notification menus. A shared authenticated user now feeds both shell menus; the duplicate profile request was removed.

## Backend API inventory

### Users

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/users/me | Bearer JWT | — | — | 200 UserResponseDto |
| GET | /api/v1/users | Bearer JWT | — | page (required), limit (required) | 200 UserListResponseDto |
| GET | /api/v1/users/{id} | Bearer JWT | — | — | 200 UserResponseDto |
| PATCH | /api/v1/users/{id} | Bearer JWT | UpdateUserDto | — | 200 UserResponseDto |
| DELETE | /api/v1/users/{id} | Bearer JWT | — | — | 204 — |
| GET | /api/v1/users/{id}/profile | Bearer JWT | — | — | 200 UserProfileResponseDto |
| PATCH | /api/v1/users/{id}/profile | Bearer JWT | UpdateUserProfileDto | — | 200 UserProfileResponseDto |
| PATCH | /api/v1/users/me/password | Bearer JWT | ChangePasswordDto | — | 204 — |

### Authentication

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/auth/register | Public | RegisterDto | — | 201 RegisterResponseDto |
| POST | /api/v1/auth/login | Public | LoginDto | — | 200 AuthTokenResponseDto |
| POST | /api/v1/auth/refresh | Public | RefreshDto | — | 200 AuthTokenResponseDto |
| POST | /api/v1/auth/logout | Bearer JWT | — | — | 204 — |
| POST | /api/v1/auth/forgot-password | Public | ForgotPasswordDto | — | 202 — |
| POST | /api/v1/auth/reset-password | Public | ResetPasswordDto | — | 204 — |
| POST | /api/v1/auth/verify-email | Public | VerifyEmailDto | — | 204 — |
| POST | /api/v1/auth/resend-verification | Public | ResendVerificationDto | — | 202 — |
| GET | /api/v1/auth/me | Bearer JWT | — | — | 200 object |
| GET | /api/v1/auth/users | Bearer JWT | — | — | 200 — |
| POST | /api/v1/auth/register/request-otp | Public | RequestRegistrationOtpDto | — | 200 — |
| POST | /api/v1/auth/register/verify-otp | Public | VerifyRegistrationOtpDto | — | 200 object |
| POST | /api/v1/auth/register/resend-otp | Public | ResendRegistrationOtpDto | — | 200 — |
| POST | /api/v1/auth/register/complete | Public | CompleteRegistrationDto | — | 201 object |

### Sessions

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/sessions | Bearer JWT | — | page (required), limit (required), userId | 200 SessionListResponseDto |
| DELETE | /api/v1/sessions | Bearer JWT | — | — | 200 — |
| GET | /api/v1/sessions/{id} | Bearer JWT | — | — | 200 SessionResponseDto |
| DELETE | /api/v1/sessions/{id} | Bearer JWT | — | — | 204 — |

### Devices

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/devices | Bearer JWT | — | page (required), limit (required), userId | 200 DeviceListResponseDto |
| GET | /api/v1/devices/{id} | Bearer JWT | — | — | 200 DeviceResponseDto |
| DELETE | /api/v1/devices/{id} | Bearer JWT | — | — | 204 — |

### API Keys

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/api-keys | Bearer JWT | CreateApiKeyDto | — | 201 — |
| GET | /api/v1/api-keys | Bearer JWT | — | page (required), limit (required) | 200 object |
| GET | /api/v1/api-keys/{id} | Bearer JWT | — | — | 200 object |
| DELETE | /api/v1/api-keys/{id} | Bearer JWT | — | — | 204 — |

### Roles

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/roles | Bearer JWT | — | page (required), limit (required) | 200 RoleListResponseDto |
| POST | /api/v1/roles | Bearer JWT | CreateRoleDto | — | 201 RoleResponseDto |
| GET | /api/v1/roles/{id} | Bearer JWT | — | — | 200 RoleResponseDto |
| PATCH | /api/v1/roles/{id} | Bearer JWT | UpdateRoleDto | — | 200 RoleResponseDto |
| DELETE | /api/v1/roles/{id} | Bearer JWT | — | — | 204 — |

### Permissions

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/permissions | Bearer JWT | — | page (required), limit (required) | 200 PermissionListResponseDto |
| GET | /api/v1/permissions/{id} | Bearer JWT | — | — | 200 PermissionResponseDto |

### User Roles

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/users/{userId}/roles | Bearer JWT | — | — | 200 UserRoleResponseDto |
| POST | /api/v1/users/{userId}/roles | Bearer JWT | AssignRoleDto | — | 204 — |
| DELETE | /api/v1/users/{userId}/roles/{roleId} | Bearer JWT | — | — | 204 — |

### Role Permissions

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/roles/{roleId}/permissions | Bearer JWT | — | — | 200 RolePermissionResponseDto |
| PUT | /api/v1/roles/{roleId}/permissions | Bearer JWT | UpdateRolePermissionsDto | — | 204 — |

### Audit Logs

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/audit-logs | Bearer JWT | — | page (required), limit (required), actorUserId, action, resourceType, resourceId | 200 AuditLogListResponseDto |

### Projects

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/projects | Bearer JWT | CreateProjectDto | — | 201 — |
| GET | /api/v1/projects | Bearer JWT | — | search, limit, offset | 200 — |
| GET | /api/v1/projects/{id} | Bearer JWT | — | — | 200 — |
| PATCH | /api/v1/projects/{id} | Bearer JWT | UpdateProjectDto | — | 200 — |
| POST | /api/v1/projects/{id}/archive | Bearer JWT | — | — | 201 — |
| POST | /api/v1/projects/{id}/restore | Bearer JWT | — | — | 201 — |
| POST | /api/v1/projects/{id}/members | Bearer JWT | AddProjectMemberDto | — | 201 ProjectMember |
| PATCH | /api/v1/projects/{id}/members/{userId} | Bearer JWT | UpdateProjectMemberDto | — | 200 ProjectMember |
| DELETE | /api/v1/projects/{id}/members/{userId} | Bearer JWT | — | — | 200 — |

### Workspaces

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/workspaces | Bearer JWT | CreateWorkspaceDto | — | 201 Workspace |
| GET | /api/v1/workspaces | Bearer JWT | — | limit, offset | 200 — |
| GET | /api/v1/workspaces/{id} | Bearer JWT | — | — | 200 Workspace |
| PATCH | /api/v1/workspaces/{id} | Bearer JWT | UpdateWorkspaceDto | — | 200 Workspace |
| POST | /api/v1/workspaces/{id}/archive | Bearer JWT | — | — | 201 Workspace |

### Boards

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/projects/{projectId}/boards | Bearer JWT | CreateBoardDto | — | 201 Board |
| GET | /api/v1/projects/{projectId}/boards | Bearer JWT | — | — | 200 array<Board> |
| GET | /api/v1/boards/{boardId} | Bearer JWT | — | — | 200 Board |
| PATCH | /api/v1/boards/{boardId} | Bearer JWT | UpdateBoardDto | — | 200 Board |
| DELETE | /api/v1/boards/{boardId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/boards/{boardId}/columns | Bearer JWT | CreateBoardColumnDto | — | 201 BoardColumn |
| PATCH | /api/v1/boards/{boardId}/columns/reorder | Bearer JWT | ReorderBoardColumnsDto | — | 200 — |
| PATCH | /api/v1/boards/{boardId}/columns/{columnId} | Bearer JWT | UpdateBoardColumnDto | — | 200 BoardColumn |
| DELETE | /api/v1/boards/{boardId}/columns/{columnId} | Bearer JWT | — | — | 200 — |
| GET | /api/v1/boards/{boardId}/filters | Bearer JWT | — | — | 200 array<BoardFilter> |
| POST | /api/v1/boards/{boardId}/filters | Bearer JWT | CreateBoardFilterDto | — | 201 BoardFilter |
| PATCH | /api/v1/boards/{boardId}/filters/{filterId} | Bearer JWT | UpdateBoardFilterDto | — | 200 BoardFilter |
| DELETE | /api/v1/boards/{boardId}/filters/{filterId} | Bearer JWT | — | — | 200 — |

### Issues

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/projects/{projectId}/issues | Bearer JWT | CreateIssueDto | — | 201 Issue |
| GET | /api/v1/projects/{projectId}/issues | Bearer JWT | — | offset (required), limit (required), search, statusId, assigneeId, reporterId, filterId, sort, direction | 200 — |
| GET | /api/v1/issues/{issueId} | Bearer JWT | — | — | 200 Issue |
| PATCH | /api/v1/issues/{issueId} | Bearer JWT | UpdateIssueDto | — | 200 Issue |
| DELETE | /api/v1/issues/{issueId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/issues/{issueId}/transition | Bearer JWT | TransitionIssueDto | — | 201 Issue |
| GET | /api/v1/issues/{issueId}/comments | Bearer JWT | — | — | 200 array<object> |
| POST | /api/v1/issues/{issueId}/comments | Bearer JWT | IssueCommentDto | — | 201 object |
| PATCH | /api/v1/issues/{issueId}/comments/{commentId} | Bearer JWT | IssueCommentDto | — | 200 object |
| DELETE | /api/v1/issues/{issueId}/comments/{commentId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/projects/{projectId}/labels | Bearer JWT | IssueLabelDto | — | 201 object |
| GET | /api/v1/projects/{projectId}/labels | Bearer JWT | — | — | 200 array<object> |
| PATCH | /api/v1/labels/{labelId} | Bearer JWT | IssueLabelDto | — | 200 object |
| DELETE | /api/v1/labels/{labelId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/issues/{issueId}/labels/{labelId} | Bearer JWT | — | — | 201 — |
| DELETE | /api/v1/issues/{issueId}/labels/{labelId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/issues/{issueId}/links | Bearer JWT | IssueLinkDto | — | 201 object |
| GET | /api/v1/issues/{issueId}/links | Bearer JWT | — | — | 200 array<object> |
| DELETE | /api/v1/issues/{issueId}/links/{linkId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/issues/{issueId}/worklogs | Bearer JWT | IssueWorklogDto | — | 201 object |
| GET | /api/v1/issues/{issueId}/worklogs | Bearer JWT | — | limit, offset | 200 — |
| PATCH | /api/v1/worklogs/{worklogId} | Bearer JWT | UpdateIssueWorklogDto | — | 200 object |
| DELETE | /api/v1/worklogs/{worklogId} | Bearer JWT | — | — | 200 — |

### Issue Configuration

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| GET | /api/v1/projects/{projectId}/issue-types | Bearer JWT | — | — | 200 array<object> |
| POST | /api/v1/projects/{projectId}/issue-types | Bearer JWT | IssueTypeDto | — | 201 object |
| PATCH | /api/v1/issue-types/{id} | Bearer JWT | IssueTypeDto | — | 200 object |
| DELETE | /api/v1/issue-types/{id} | Bearer JWT | — | — | 200 — |
| GET | /api/v1/projects/{projectId}/issue-statuses | Bearer JWT | — | — | 200 array<object> |
| POST | /api/v1/projects/{projectId}/issue-statuses | Bearer JWT | IssueStatusDto | — | 201 object |
| PATCH | /api/v1/issue-statuses/{id} | Bearer JWT | IssueStatusDto | — | 200 object |
| DELETE | /api/v1/issue-statuses/{id} | Bearer JWT | — | — | 200 — |
| GET | /api/v1/projects/{projectId}/issue-priorities | Bearer JWT | — | — | 200 array<object> |
| POST | /api/v1/projects/{projectId}/issue-priorities | Bearer JWT | IssuePriorityDto | — | 201 object |
| PATCH | /api/v1/issue-priorities/{id} | Bearer JWT | IssuePriorityDto | — | 200 object |
| DELETE | /api/v1/issue-priorities/{id} | Bearer JWT | — | — | 200 — |

### Sprints

| Method | Path | Authentication | Request DTO | Query parameters | Success response |
|---|---|---|---|---|---|
| POST | /api/v1/boards/{boardId}/sprints | Bearer JWT | CreateSprintDto | — | 201 Sprint |
| GET | /api/v1/boards/{boardId}/sprints | Bearer JWT | — | — | 200 array<Sprint> |
| GET | /api/v1/sprints/{sprintId} | Bearer JWT | — | — | 200 — |
| PATCH | /api/v1/sprints/{sprintId} | Bearer JWT | UpdateSprintDto | — | 200 Sprint |
| DELETE | /api/v1/sprints/{sprintId} | Bearer JWT | — | — | 200 — |
| POST | /api/v1/sprints/{sprintId}/start | Bearer JWT | — | — | 201 Sprint |
| POST | /api/v1/sprints/{sprintId}/complete | Bearer JWT | — | — | 201 Sprint |
| POST | /api/v1/sprints/{sprintId}/issues | Bearer JWT | AddSprintIssueDto | — | 201 array<object> |
| PATCH | /api/v1/sprints/{sprintId}/issues/reorder | Bearer JWT | ReorderSprintIssuesDto | — | 200 array<object> |
| DELETE | /api/v1/sprints/{sprintId}/issues/{issueId} | Bearer JWT | — | — | 200 array<object> |

## OpenAPI schemas

Required fields are listed explicitly; `?` marks nullable. Properties retain the types/enums/length constraints declared by OpenAPI.

| Schema | Properties and constraints | Required |
|---|---|---|
| UserResponseDto | id:string, email:string, username?:string, status:string, emailVerified:boolean, emailVerifiedAt?:string(date-time), lastLoginAt?:string(date-time), createdAt:string(date-time), updatedAt:string(date-time) | id, email, username, status, emailVerified, emailVerifiedAt, lastLoginAt, createdAt, updatedAt |
| UserListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| UserProfileResponseDto | userId:string, firstName?:string, lastName?:string, displayName?:string, avatarUrl?:string, phone?:string, timezone?:string, locale?:string, dateOfBirth?:string, createdAt:string(date-time), updatedAt:string(date-time) | userId, firstName, lastName, displayName, avatarUrl, phone, timezone, locale, dateOfBirth, createdAt, updatedAt |
| UpdateUserDto | username:string min=3 max=100 pattern=^[a-zA-Z0-9_.-]+$ | — |
| UpdateUserProfileDto | firstName?:string max=100, lastName?:string max=100, displayName?:string max=100, avatarUrl?:string max=500, phone?:string max=30, timezone?:string max=100, locale?:string max=20, dateOfBirth?:string | — |
| ChangePasswordDto | currentPassword:string, newPassword:string min=8 max=128 | currentPassword, newPassword |
| RegisterDto | email:string(email) max=320, password:string min=8 max=128, username:string min=3 max=100 pattern=^[a-zA-Z0-9_.-]+$ | email, password |
| RegisterResponseDto | id:string, email:string, username?:string, status:string, emailVerified:boolean, createdAt:string(date-time) | id, email, username, status, emailVerified, createdAt |
| LoginDto | email:string(email) max=320, password:string min=8 max=128 | email, password |
| AuthTokenResponseDto | accessToken:string, refreshToken:string, tokenType:string, expiresIn:number | accessToken, refreshToken, tokenType, expiresIn |
| RefreshDto | refreshToken:string | refreshToken |
| ForgotPasswordDto | email:string(email) | email |
| ResetPasswordDto | token:string, newPassword:string min=8 max=128 | token, newPassword |
| VerifyEmailDto | token:string | token |
| ResendVerificationDto | email:string(email) | email |
| RequestRegistrationOtpDto | email:string(email) max=254 | email |
| VerifyRegistrationOtpDto | email:string(email), otp:string pattern=^\d{6}$ | email, otp |
| ResendRegistrationOtpDto | email:string(email) max=254 | email |
| CompleteRegistrationDto | registrationTicket:string max=128, username:string min=3 max=30 pattern=^[a-zA-Z0-9_]+$, password:string min=8 max=128 | registrationTicket, password |
| SessionResponseDto | id:string, userId:string, deviceId:string, status:active/revoked/expired, ipAddress?:string, userAgent?:string, country?:string, expiresAt:string(date-time), lastActivityAt?:string(date-time), revokedAt?:string(date-time), revokeReason?:string, createdAt:string(date-time), isCurrent:boolean | id, userId, deviceId, status, ipAddress, userAgent, country, expiresAt, lastActivityAt, revokedAt, revokeReason, createdAt, isCurrent |
| SessionListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| DeviceResponseDto | id:string, userId:string, fingerprint?:string, deviceType:web/mobile/desktop/tablet/other, platform?:string, version?:string, appVersion?:string, deviceName?:string, model?:string, manufacturer?:string, browser?:string, ipAddress?:string, country?:string, timezone?:string, trusted:boolean, status:active/inactive/revoked, lastSeenAt?:string(date-time), createdAt:string(date-time), isCurrent:boolean | id, userId, fingerprint, deviceType, platform, version, appVersion, deviceName, model, manufacturer, browser, ipAddress, country, timezone, trusted, status, lastSeenAt, createdAt, isCurrent |
| DeviceListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| CreateApiKeyDto | name:string max=100, expiresAt:string, scopes:array | name, scopes |
| RoleResponseDto | id:string, code:string, name:string, description?:string, isSystem:boolean, createdAt:string(date-time), updatedAt:string(date-time) | id, code, name, description, isSystem, createdAt, updatedAt |
| RoleListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| CreateRoleDto | code:string min=2 max=50 pattern=^[a-zA-Z0-9_.-]+$, name:string min=2 max=100, description:string max=500 | code, name |
| UpdateRoleDto | name:string min=2 max=100, description?:string max=500 | — |
| PermissionResponseDto | id:string, code:string, resource:string, action:string, description?:string, createdAt:string(date-time), updatedAt:string(date-time) | id, code, resource, action, description, createdAt, updatedAt |
| PermissionListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| UserRoleResponseDto | roles:array | roles |
| AssignRoleDto | roleId:string(uuid) | roleId |
| RolePermissionResponseDto | permissions:array | permissions |
| UpdateRolePermissionsDto | permissionIds:array | permissionIds |
| AuditLogResponseDto | id:string, actorUserId?:string, action:string, resourceType:string, resourceId?:string, metadata?:object, ipAddress?:string, userAgent?:string, createdAt:string(date-time) | id, actorUserId, action, resourceType, resourceId, metadata, ipAddress, userAgent, createdAt |
| AuditLogListResponseDto | items:array, page:number, limit:number, total:number, totalPages:number | items, page, limit, total, totalPages |
| CreateProjectDto | key:string max=20 pattern=^[A-Z][A-Z0-9]*$, name:string max=150, description:string, projectTypeKey:SOFTWARE/SERVICE_MANAGEMENT/BUSINESS, style:TEAM_MANAGED/COMPANY_MANAGED, templateKey:SCRUM/KANBAN/BUG_TRACKING, accessLevel:OPEN/LIMITED/PRIVATE, defaultAssignee:PROJECT_LEAD/UNASSIGNED, leadId:string, url:string, avatarUrl:string | name, projectTypeKey, style, templateKey, accessLevel, defaultAssignee |
| UpdateProjectDto | name:string max=150, description:string, projectType:string, leadId?:string(uuid), url?:string, avatarUrl?:string | — |
| AddProjectMemberDto | userId:string(uuid), role:ADMIN/DEVELOPER/VIEWER | userId, role |
| ProjectMember | (properties not documented) | — |
| UpdateProjectMemberDto | role:ADMIN/DEVELOPER/VIEWER | role |
| CreateWorkspaceDto | name:string min=2 max=120 | name |
| Workspace | (properties not documented) | — |
| UpdateWorkspaceDto | name:string min=2 max=120 | — |
| CreateBoardDto | name:string min=2 max=120, type:SCRUM/KANBAN, description:string max=1000, isDefault:boolean | name, type |
| Board | (properties not documented) | — |
| UpdateBoardDto | name:string min=2 max=120, description?:string max=1000, isDefault:boolean | — |
| CreateBoardColumnDto | name:string min=1 max=120, statusId:string(uuid), position:number min=0 max=100000 | name, statusId |
| BoardColumn | (properties not documented) | — |
| ReorderBoardColumnsDto | ids:array | ids |
| UpdateBoardColumnDto | name:string min=1 max=120, statusId:string(uuid) | — |
| BoardFilter | (properties not documented) | — |
| BoardFilterConditionDto | field:issueTypeId/statusId/priorityId/assigneeId/reporterId/label/sprintId, operator:EQ/NE/IN/NOT_IN/CONTAINS/IS_EMPTY/NOT_EMPTY, value:object | field, operator |
| BoardFilterQueryDto | match:ALL/ANY, conditions:array | match, conditions |
| CreateBoardFilterDto | name:string min=2 max=120, query:object, isDefault:boolean | name, query |
| UpdateBoardFilterDto | name:string min=2 max=120, query:object, isDefault:boolean | — |
| CreateIssueDto | summary:string min=1 max=255, description:string max=20000, issueTypeId:string(uuid), statusId:string(uuid), priorityId:string(uuid), assigneeId:string(uuid), reporterId:string(uuid), parentIssueId:string(uuid), dueDate:string, storyPoints:number min=0 max=100000, estimateSeconds:number min=0 | summary |
| Issue | (properties not documented) | — |
| UpdateIssueDto | summary:string min=1 max=255, description?:string max=20000, issueTypeId:string(uuid), statusId:string(uuid), priorityId:string(uuid), assigneeId?:string(uuid), parentIssueId?:string(uuid), dueDate?:string, storyPoints?:number min=0 max=100000, estimateSeconds?:number min=0 | — |
| TransitionIssueDto | statusId:string(uuid) | statusId |
| IssueCommentDto | content:string min=1 max=10000 | content |
| IssueLabelDto | name:string min=1 max=80, color:string max=20 | name |
| IssueLinkDto | targetIssueId:string(uuid), linkType:BLOCKS/IS_BLOCKED_BY/RELATES_TO/DUPLICATES/IS_DUPLICATED_BY | targetIssueId, linkType |
| IssueWorklogDto | timeSpentSeconds:number min=1, startedAt:string, description:string max=10000 | timeSpentSeconds, startedAt |
| UpdateIssueWorklogDto | timeSpentSeconds:number min=1, startedAt:string, description?:string max=10000 | — |
| IssueTypeDto | name:string min=2 max=80, category:EPIC/STORY/TASK/BUG/SUBTASK, description:string max=2000, icon:string max=100, color:string max=20, position:number min=0, isSubtask:boolean | name, category |
| IssueStatusDto | name:string min=2 max=80, category:TO_DO/IN_PROGRESS/DONE, color:string max=20, position:number min=0, isInitial:boolean, isFinal:boolean | name, category |
| IssuePriorityDto | name:string min=2 max=40, level:number min=1 max=100, color:string max=20, position:number min=0 | name, level |
| CreateSprintDto | name:string min=2 max=120, goal:string max=5000, startDate:string, endDate:string | name |
| Sprint | (properties not documented) | — |
| UpdateSprintDto | name:string min=2 max=120, goal?:string max=5000, startDate?:string, endDate?:string | — |
| AddSprintIssueDto | issueId:string(uuid) | issueId |
| ReorderSprintIssuesDto | issueIds:array | issueIds |


## 2. Existing frontend functionality and integration gaps

- Before the first slice, the register route's email step did not request an OTP and completion was treated as token issuing. The first slice now wires request/verify/resend/complete; completion creates the account and sends the user to login because the backend does not issue tokens there.
- `GET /auth/me` and `GET /users/me` are both valid. The former returns a current-session model; the latter returns the documented `UserResponseDto`. Profile display fields are a separate `GET /users/{id}/profile` contract.
- Before the first slice, `container.ts` created a second HttpClient and repository calls referenced unsupported methods/options. The first slice now shares one client, supports refresh bypass/query params, parses the backend error envelope, and stores rotated tokens from the documented token DTO.
- Tokens are stored in browser localStorage. `src/app/api/auth/refresh` is a stub returning `{ok:true}` and is not a usable session proxy.
- Project repository and dashboard shell initially used local fallback projects after API errors. The authenticated shell no longer displays project fallback rows and its repository is configured to surface API failures. Board code still has default/mock columns and task fallback paths.
- Header entries without implemented pages and social sign-in controls were removed from the active auth/shell views; the backend has no OAuth operations.
- Workspace list response has no schema in Swagger. Backend source was inspected: `GET /workspaces?offset&limit` returns `{items,total}`; each serialized workspace contains a `props` object with `id, ownerId, name, slug, status, createdAt, updatedAt`. The first slice adds an authenticated workspace selector. Project list accepts `search, limit, offset` only and returns no workspace id, so selecting a workspace cannot yet scope the project sidebar.
- **Workspace/project authorization verification:** `CreateProjectDto`, `CreateProjectUseCase`, `ProjectProps`, and `ProjectOrmEntity` have no `workspaceId`/workspace relation. `GET /projects` accepts only `offset`, `limit`, and `search`; its repository filters by `project_members.user_id`, not workspace membership. `ProjectResponse.fromDomain` also omits the `workspaceId` declared by its interface. Workspace membership scoping exists for `GET /workspaces`, but project create/list/detail contracts do not bind projects to workspaces. In addition, `GetProjectByIdUseCase` and `UpdateProjectUseCase` load by project id without a user/workspace argument; the controller's `PermissionGuard` checks the caller's global `projects.read`/`projects.update` permission, not membership in that project. Project ID cross-user access therefore needs backend review and object-level enforcement; workspace isolation cannot be enforced or proven. The selector now indicates that project lists are not workspace-scoped; it is a persisted UI selection only.
- There is no single shared design-system boundary. The previously reported Base UI `asChild`/render-prop mismatches and case-only duplicate Button/Input imports were resolved in the Frontend Quality Follow-up; the current strict TypeScript check passes. Six non-blocking lint warnings remain, including two raw image elements and unused symbols.

## 3. Contract interpretation and errors

All operations in the live OpenAPI document are inventoried above with method, path, operation-level bearer requirement, request DTO, query names, and documented success responses. The schema table below lists each OpenAPI schema, properties, constraints, nullable markers, and required fields. Swagger documents success responses only; it does not declare error schemas.

The sibling backend source confirms the common error body is `{statusCode, code, message, timestamp}`. A live unauthenticated request to `/api/v1/workspaces` returned `401` with code `UNAUTHORIZED` and message `Authentication required`. The global exception filter also emits 400/401/403/404/409/429/500 variants of this envelope.

Auth-specific facts verified in DTO/controller/use-case source:

- Login is public `POST /api/v1/auth/login`, with required email (valid email, max 320) and password (8–128 chars); response has required `accessToken`, `refreshToken`, `tokenType`, and `expiresIn`.
- Refresh is public `POST /api/v1/auth/refresh`, requiring a non-empty `refreshToken`, and returns the same token response. Logout is bearer protected and returns 204.
- `GET /api/v1/users/me` returns `UserResponseDto`; `GET /api/v1/auth/me` returns the inline current-session model. The profile DTO includes displayName/name parts/avatarUrl and is requested by user id.
- OTP request/resend accept email; verification requires email and a six-digit numeric OTP and returns `registrationTicket` and `expiresIn`. Complete requires registrationTicket and password, accepts optional username (3–30 characters matching alphanumeric/underscore), creates the account, and does **not** issue auth tokens. The frontend must then direct the user to login.
- No OAuth/social sign-in endpoints are documented.

## 4. Recommended shared HYBRA product UI architecture

Keep App Router and current layers. Consolidate primitives under `src/components/ui`; adapt duplicate consumers incrementally. Keep feature views under `src/presentation/components` and API work in feature services/repositories/use cases.

- **App shell:** AppShell, AppSidebar, AppHeader, WorkspaceSwitcher, UserMenu, Breadcrumbs, PageHeader.
- **Navigation:** ProjectSidebar and ProjectNav; show only implemented routes.
- **Shared data/feedback:** DataTable, EmptyState, LoadingState, ErrorState, StatusBadge, AvatarGroup, FormField, Skeleton, Toast.
- **Feature primitives:** IssueCard/Row/DetailPanel/CreateDialog and selectors; BoardView/Column/Toolbar/FilterBar; SprintHeader/Card/Backlog/PlanningPanel.
- **Data flow:** Server Components for static composition, Client Components for interactive state; typed feature API → repository → use case → presentation hook. Keep one transport client, one auth context, and one owner for cache/invalidation.

## 5. Module-by-module implementation roadmap

1. **Auth + application shell:** reconcile DTOs/client/token refresh, wire login and OTP registration, load user and profile, protect dashboard while restoring session, remove fake social/project fallbacks, add workspace switcher using the verified list response.
2. **Workspace/project:** typed APIs and views, create/edit/archive/restore, membership and role display. Project scoping cannot be enforced by the current list contract because it has no workspace filter; backend contract support is needed.
3. **Board/issue foundation:** typed board/column/filter and issue APIs; dynamic board columns; real issue listing/cards/status transitions; remove mock task storage.
4. **Issue detail:** create/edit, comments, labels, links, worklogs, supported search/filter parameters, permission-aware actions.
5. **Sprint:** list/create/edit/start/complete, backlog membership/order, state and date validation.
6. **Users/security/admin:** profile update/password, sessions/devices/API keys, roles/permissions/audit, pagination and centralized auth errors.
7. **Cross-cutting:** consolidate primitives, responsive/accessibility states, cancellation/caching, remove unsupported navigation.
8. **Verification:** build, lint, direct TypeScript check, manual auth/API smoke checks. `package.json` declares lint and build only; it has no test or typecheck script.

## 6. Technical risks and dependencies

- Swagger has empty/inline response schemas for Workspace, Board, Issue, Sprint and several list responses. Backend source fills the Workspace list gap; improving these OpenAPI response definitions is a dependency for safe client generation.
- Workspace list is membership scoped, but project listing has no workspace filter or selected-workspace header. UI selection alone cannot enforce project/workspace isolation.
- localStorage tokens are readable by injected scripts. An httpOnly cookie/BFF session would reduce XSS exposure but requires deliberate session and CSRF design.
- Smallest compatible backend workspace contract: add optional `workspaceId` to `CreateProjectDto` and `CreateProjectUseCase` (preserving existing callers), add nullable `workspaceId` to project domain/entity/ORM and a migration/index, validate workspace membership before create, add optional `workspaceId` to `ListProjectsDto`/controller/use case/repository and filter in SQL after verifying membership, and include `workspaceId` in project response. Existing projects remain `NULL` and unscoped legacy calls retain current behavior during migration; do not treat a frontend filter as authorization. Detail/update/archive/member paths will also need workspace membership checks once a project is associated. A backend owner should decide how to backfill existing project associations.
- Refresh token rotation and concurrent 401 handling require the same shared client instance.
- Error formats are absent from OpenAPI; the frontend can use the observed backend exception filter envelope with safe fallback parsing.
- The current repository-wide typecheck reports many existing Base UI/shadcn prop errors, so full strict type validation is already blocked outside this vertical slice.
- No tests are configured in package.json. Available scripts are `npm run lint` and `npm run build`; `npx tsc --noEmit` is available for direct typecheck.
- No backend changes are included; contract documentation gaps remain recorded dependencies.

### First vertical slice delivered

- Login calls the documented endpoint; access/refresh tokens are stored from its response and refresh sends the required refresh token. Current user and profile are loaded from `/users/me` and `/users/{id}/profile`.
- Dashboard content waits for session restoration and is withheld for an unauthenticated session; backend endpoints remain responsible for authorization.
- Registration invokes the existing OTP request/verify/resend endpoints and completes with the actual request DTO. It then directs the new account to login.
- The shell has a server-fed workspace selector, current user menu, supported navigation entries, and no seeded project rows.
- Project/workspace scoping remains blocked by missing workspace fields/filtering in the project API contract.

### Additional backend security finding

Backend source currently logs the login result in `AuthController.login`, and logs the generated OTP in the registration request handler. The login result contains access and refresh tokens. This violates the no-token/no-OTP logging requirement outside the frontend repository and needs backend remediation before production use; backend files were left untouched under the stated constraint.

Additional backend auth logs were found in `auth/application/use-cases/login.use-case.ts` (email/IP, security result, and user object), `request-registration-otp.use-case.ts` (OTP), `complete-registration.use-case.ts` (registration ticket hash, challenge, and username values), and resend-verification flow (user and token). Remove or redact these logs in backend scope. Frontend auth views now map structured API errors to safe generic messages so backend validation strings cannot echo submitted credentials or registration data into the UI.

Recommended token architecture is a same-origin Backend-for-Frontend session using `Secure`, `HttpOnly`, `SameSite` cookies, with refresh rotation held server-side and CSRF protection for state-changing requests. Current bearer-token browser storage remains XSS-readable and is not considered secure. Adopting the recommendation requires backend cookie/session endpoints (or a BFF), cookie issuance/clearing, CSRF policy, and coordinated CORS/origin settings; it is not a frontend-only storage swap.

## 7. Phase 2 workspace/project implementation status

- Implemented frontend calls use the shared `HttpClient` and application container for `GET /workspaces?offset&limit`, `GET /workspaces/{id}`, `POST /workspaces` with `{name}`, `PATCH /workspaces/{id}` with optional `{name}`, and `POST /workspaces/{id}/archive`. These routes require bearer JWT. Backend validation permits workspace names of 2–120 characters. Listing is scoped by `workspace_members.user_id`; detail verifies membership; rename permits OWNER/ADMIN; archive permits OWNER only. Create creates the caller's one Personal Workspace and conflicts if an owned workspace already exists.
- Workspace creation, listing, details, rename, archive confirmation, active selection, and workspace navigation are implemented. Active workspace ID is the only persisted workspace value and is not authorization data. Workspace role is absent from workspace responses, so UI cannot hide owner/admin-only controls; the backend remains authoritative and the UI displays its authorization errors safely.
- Backend has workspace-member entities, DTOs, repositories, and use cases, but the only registered workspace HTTP controller has no member-list/add/update/remove routes. Member management is unavailable to the frontend.
- Project-member routes currently expose POST add, PATCH role update, and DELETE removal, but no GET member listing route. Workspace role values in source are OWNER/ADMIN/MEMBER; project role values are a separate contract. No workspace membership role is included in the workspace list/detail serialization.
- The Projects directory uses only the documented `GET /projects` query fields `offset`, `limit`, and `search`, preserves `{items,total}`, and reflects its current project-membership filter. It is explicitly global/read-only in the UI. Project details, boards, settings, create/archive/restore, and member operations are gated until the API enforces workspace association and object-level authorization.
- Backend Project `CreateProjectDto` has required `name`, `projectTypeKey`, `style`, `templateKey`, `accessLevel`, and `defaultAssignee`, with optional `key`, `description`, `leadId`, `url`, and `avatarUrl`. It has no `workspaceId`. `ProjectProps` and `ProjectOrmEntity` likewise lack a workspace relation. `GET /projects` does not accept `workspaceId`; it joins `project_members` by the current user. `GET/PATCH /projects/{id}` use cases load by project ID without workspace/member identity; the controller guard checks global permission names. Therefore frontend-only project filtering or guessed-ID validation would not satisfy tenant isolation.
- Project keys are currently globally unique: the ORM has a unique index on `projects.key` and `existsByKey` checks globally. This conflicts with the required workspace-scoped uniqueness (`UNIQUE(workspace_id,key)`). The backend needs a workspace foreign key, migration/backfill plan, composite unique index, workspace-aware key generation, membership validation on every project operation, workspace-scoped listing, and response DTO workspace ID before full project flows can be enabled.
- The smallest compatible backend contract remains: add nullable `workspaceId` during transition; authorize create and list against workspace membership; return workspace ID; scope project-key uniqueness; then add project/workspace checks to detail, update, archive, restore, and member routes. Existing projects require an explicit workspace backfill. Do not enable project writes or tenant-specific views until those changes are deployed.

## 8. Phase 3 Issue API contract and integration assessment

**Inspection date:** 2026-12-18. The live Swagger UI document was read from `http://localhost:3001/docs/swagger-ui-init.js` because the `/docs` page itself was not reachable in this inspection. Issue controller, DTO, use-case, domain entity, repository and project authorization source were also inspected in the sibling backend repository. Paths below are the actual OpenAPI paths; `{...}` denotes path parameters. All Issue and Issue Configuration operations are documented with Bearer JWT authentication. Swagger does not define error response schemas; backend source uses the shared exception format already recorded above.

### 8.1 Issue operations

| Method and path | Request/query contract | Success response | Authorization verified in source |
|---|---|---|---|
| `GET /api/v1/projects/{projectId}/issues` | Query `offset`, `limit` (OpenAPI marks required); optional `search`, `statusId`, `assigneeId`, `reporterId`, `filterId`, `sort` (`createdAt \| updatedAt \| issueNumber`), `direction` (`ASC \| DESC`). DTO initializes offset 0 and limit 20; `limit` is 1–100. | 200 `{items,total}` from repository. | Project membership required. The controller also has class-level `issues.read`. |
| `POST /api/v1/projects/{projectId}/issues` | `CreateIssueDto`: required `summary` (1–255); optional `description` (≤20,000), UUID `issueTypeId`, `statusId`, `priorityId`, `assigneeId`, `reporterId`, `parentIssueId`; date `dueDate`; nonnegative `storyPoints` (≤100,000), integer nonnegative `estimateSeconds`. | 201 Issue | Project editor role; referenced type/status/priority and parent must belong to same project; assignee must be project member; non-self reporter requires admin. |
| `GET /api/v1/issues/{issueId}` | No body/query. | 200 Issue | Issue is resolved to its project and project membership is required. |
| `PATCH /api/v1/issues/{issueId}` | `UpdateIssueDto`: optional summary, description (nullable), type/status/priority UUIDs, assignee/parent UUIDs (nullable), dueDate (nullable), storyPoints/estimateSeconds (nullable). Only provided fields are applied. | 200 Issue | Project editor role; type/status/priority and parent are checked against the same project; assignee must be a project member. Status change validates transition category. |
| `DELETE /api/v1/issues/{issueId}` | No body/query. | 200 `{message}` | Project admin role; soft deletes. |
| `POST /api/v1/issues/{issueId}/transition` | `TransitionIssueDto`: required UUID `statusId`. | 201 Issue | Project editor role; target status must belong to same project and transition categories are validated by backend. |
| `GET /api/v1/issues/{issueId}/comments` | No body/query; unpaginated. | 200 array (Swagger item shape is generic object). | Issue project membership required; repository order is `createdAt ASC`. |
| `POST /api/v1/issues/{issueId}/comments` | `IssueCommentDto`: required content 1–10,000 characters. | 201 object (schema unspecified). | Project editor role. |
| `PATCH /api/v1/issues/{issueId}/comments/{commentId}` | Same `IssueCommentDto`. | 200 object (schema unspecified). | Project member may edit own comment; other comments require project admin. Comment must belong to path issue. |
| `DELETE /api/v1/issues/{issueId}/comments/{commentId}` | No body/query. | 200 `{message}` | Own comment or project admin; comment must belong to path issue. |

Issue JSON serialization in backend source includes `id`, `projectId`, `issueNumber`, `issueKey`, `summary`, `description`, `issueTypeId`, `statusId`, `statusCategory`, `priorityId`, `assigneeId`, `reporterId`, `parentIssueId`, `dueDate`, `storyPoints`, `estimateSeconds`, `resolvedAt`, `createdBy`, `updatedBy`, `createdAt`, and `updatedAt`. Swagger's `Issue` schema is empty, and does not document this shape. Comments also lack a concrete response schema; the repository returns records with issueId, authorId, content, and timestamps, which must be confirmed against the ORM record before client DTOs are finalized.

### 8.2 Labels

| Method and path | Request | Success response | Authorization verified in source |
|---|---|---|---|
| `GET /api/v1/projects/{projectId}/labels` | None | 200 array (generic object items in Swagger) | Project member; backend sorts by name. |
| `POST /api/v1/projects/{projectId}/labels` | `IssueLabelDto`: name 1–80, optional color ≤20 | 201 object (generic) | Project admin. |
| `PATCH /api/v1/labels/{labelId}` | `IssueLabelDto`: required name (1–80), optional color ≤20. The controller accepts the same required DTO as create. | 200 object (generic) | Admin of label's project. |
| `DELETE /api/v1/labels/{labelId}` | None | 200 `{message}` | Admin of label's project. This removes the project label. |
| `POST /api/v1/issues/{issueId}/labels/{labelId}` | None | 201 (response undocumented) | Project editor; label must belong to issue's project. |
| `DELETE /api/v1/issues/{issueId}/labels/{labelId}` | None | 200 (response undocumented) | Project editor. This only removes the issue assignment. |

### 8.3 Project Issue Types, Statuses and Priorities

Each configuration list/create path is `GET/POST /api/v1/projects/{projectId}/issue-types`, `.../issue-statuses`, and `.../issue-priorities`. Each update/delete path is `PATCH/DELETE /api/v1/issue-types/{id}`, `.../issue-statuses/{id}`, and `.../issue-priorities/{id}`. All require Bearer JWT and the backend's `project.settings.manage` permission at controller level. List requires project membership; create/update/delete requires Project ADMIN in `ProjectAuthorizationService`. Create/update return generic object schemas; delete returns a message object. Backend configuration records are project scoped:

- Type DTO: required `name` (2–80), `category` (`EPIC`, `STORY`, `TASK`, `BUG`, `SUBTASK`); optional description (≤2,000), icon (≤100), color (≤20), position (integer ≥0), isSubtask (boolean). Backend prevents deleting the last type.
- Status DTO: required `name` (2–80), `category` (`TO_DO`, `IN_PROGRESS`, `DONE`); optional color (≤20), position (integer ≥0), isInitial, isFinal. Backend rejects deletion of an initial status. There is no endpoint to enumerate allowed per-status transitions; backend validates the category transition in the transition/use case.
- Priority DTO: required `name` (2–40), integer `level` 1–100; optional color (≤20), position (integer ≥0). Backend prevents deleting the last priority.

The Issue API does not expose explicit transition enumeration, and does not include type/status/priority objects in the serialized Issue. Clients must load project configuration and resolve IDs from those project-scoped lists. Status changes should call the dedicated transition endpoint; do not use Issue PATCH for workflow transitions.

### 8.4 Security and workspace isolation blocker

Backend issue use cases consistently resolve the issue's project and check project membership/editor/admin roles; configuration operations similarly check membership/admin. Label assignment verifies project equality. This is a useful Project boundary, but it does not establish Workspace isolation: the Project domain/ORM still has no `workspaceId` or workspace relation, and neither Project nor Issue APIs accept or return a workspace ID. Consequently there is no safe way for the frontend to prove that a project and its issues belong to the selected workspace. The backend project-membership checks do not address this missing tenant relationship.

Per the Phase 3 tenant isolation rule, Issue list/detail/create/edit/delete, comments, labels, and configuration screens remain unavailable under the current workspace/project routes. Do not send browser-supplied workspace IDs as a substitute or filter an unscoped list in the browser. Once the Phase 2 backend workspace contract is deployed and project membership checks are retained, these Issue APIs can be integrated with workspace+project-qualified cache keys. The same-workspace issue/project checks in IssueUseCase provide a sound project-scoped starting point.

### 8.5 OpenAPI and backend dependencies

- OpenAPI does not describe the Issue response properties, the exact list `{items,total}` item schema, comment/label/config record properties, or common error schemas. Backend source must remain the DTO source until these schemas are published.
- Several `PATCH` DTOs describe all fields as required in Swagger despite class-validator `IsOptional` usage/source methods that preserve omitted fields. Backend should annotate requiredness accurately and publish response DTO classes.
- OpenAPI marks issue list `offset`/`limit` as required while the backend DTO provides defaults. Align docs and runtime behavior before generating clients.
- The class-level Issue controller permission is `issues.read`; project role checks in the use cases enforce read/editor/admin operations. Backend should review whether its global permission guard should use per-operation permission codes as well, without weakening project-role checks.
- Deploy and verify the workspace-to-project relation, membership-scoped project list/create and all project object authorization described in Phase 2 before enabling this Phase 3 UI. Decide a backfill for existing projects and add workspace checks to project, issue, comment, label, and configuration access paths.

### 8.6 Phase 3 implementation status

No Issue production UI or client data layer was enabled in this phase because the explicit workspace isolation precondition is absent. Existing board/task views contain local/mock behavior and remain behind the existing project gate; they are not treated as working Issue integrations. The independently verified contract inventory above is ready for implementation after backend workspace scoping is deployed. No backend files were modified.

## 9. Phase 4 Board and Sprint contract assessment

**Inspection date:** 2026-12-18. Verified against live OpenAPI at `http://localhost:3001/docs/swagger-ui-init.js` and backend Board/Sprint controllers, DTOs, use cases, domain entities, ORM entities, repositories, and Issue list/transition code.

### 9.1 Board contracts

All Board routes require Bearer JWT. Access is project scoped: listing/detail require project membership; create/update/delete and configuration require project ADMIN. The controller also requires the corresponding global `boards.read`, `boards.create`, `boards.update`, or `boards.delete` permission.

| Method and path | Request | Success |
|---|---|---|
| `POST /api/v1/projects/{projectId}/boards` | `CreateBoardDto`: name (2–120), type (`SCRUM` or `KANBAN`), optional description (≤1,000), optional `isDefault`. | 201 Board |
| `GET /api/v1/projects/{projectId}/boards` | None | 200 Board array, ordered `createdAt ASC` |
| `GET /api/v1/boards/{boardId}` | None | 200 Board |
| `PATCH /api/v1/boards/{boardId}` | `UpdateBoardDto`: optional name, nullable description, optional `isDefault` | 200 Board |
| `DELETE /api/v1/boards/{boardId}` | None | 200 message; conflicts while dependent sprints exist |
| `POST /api/v1/boards/{boardId}/columns` | `CreateBoardColumnDto`: name (1–120), required UUID statusId, optional integer position (0–100,000) | 201 BoardColumn |
| `PATCH /api/v1/boards/{boardId}/columns/reorder` | `ReorderBoardColumnsDto`: required unique UUID `ids` array containing every column exactly once | 200 message; reorder is transactional |
| `PATCH /api/v1/boards/{boardId}/columns/{columnId}` | Optional name (1–120), optional UUID statusId | 200 BoardColumn |
| `DELETE /api/v1/boards/{boardId}/columns/{columnId}` | None | 200 message |
| `GET /api/v1/boards/{boardId}/filters` | None | 200 BoardFilter array |
| `POST /api/v1/boards/{boardId}/filters` | name (2–120), query, optional isDefault | 201 BoardFilter |
| `PATCH /api/v1/boards/{boardId}/filters/{filterId}` | Optional name/query/isDefault | 200 BoardFilter |
| `DELETE /api/v1/boards/{boardId}/filters/{filterId}` | None | 200 message |

Board JSON fields are `id`, `projectId`, `name`, `description`, `type`, `isDefault`, `createdBy`, `createdAt`, `updatedAt`. A column has `id`, `boardId`, `name`, `statusId`, `position`, and timestamps. A filter has `id`, `boardId`, `name`, `query`, `isDefault`, and timestamps. The filter query format is `{match: "ALL" | "ANY", conditions: [{field,operator,value?}]}`. Supported fields are `issueTypeId`, `statusId`, `priorityId`, `assigneeId`, `reporterId`, `label`, and `sprintId`; operators are `EQ`, `NE`, `IN`, `NOT_IN`, `CONTAINS`, `IS_EMPTY`, and `NOT_EMPTY`. Backend validation limits conditions to 25, IN lists to 100, and scalar values to 200 characters. `CONTAINS` only supports label. No JQL support is implemented.

### 9.2 Sprint contracts and behavior

All Sprint routes require Bearer JWT and global `sprints.read`. List/detail require project membership; create/update/delete/start/complete and issue membership changes require project ADMIN in the use case.

| Method and path | Request | Success |
|---|---|---|
| `POST /api/v1/boards/{boardId}/sprints` | `CreateSprintDto`: name (2–120), optional goal (≤5,000), optional ISO startDate/endDate | 201 Sprint |
| `GET /api/v1/boards/{boardId}/sprints` | None | 200 Sprint array ordered `createdAt DESC` |
| `GET /api/v1/sprints/{sprintId}` | None | Backend returns `{sprint, issues}`; OpenAPI response schema is unspecified |
| `PATCH /api/v1/sprints/{sprintId}` | Optional name (2–120), nullable goal, nullable ISO dates | 200 Sprint; only FUTURE can update |
| `DELETE /api/v1/sprints/{sprintId}` | None | 200 message; only FUTURE, and only when empty |
| `POST /api/v1/sprints/{sprintId}/start` | None | 201 Sprint; only FUTURE, and start/end dates must be set |
| `POST /api/v1/sprints/{sprintId}/complete` | None | 201 Sprint; only ACTIVE |
| `POST /api/v1/sprints/{sprintId}/issues` | `AddSprintIssueDto`: UUID issueId | 201 sprint issue array |
| `PATCH /api/v1/sprints/{sprintId}/issues/reorder` | `ReorderSprintIssuesDto`: unique UUID `issueIds`, exactly every current sprint issue | 200 sprint issue array; transactional |
| `DELETE /api/v1/sprints/{sprintId}/issues/{issueId}` | None | 200 sprint issue array; CLOSED sprint rejects removal |

Sprint states are the backend enum `FUTURE`, `ACTIVE`, `CLOSED`. Sprint entity fields are `id`, `projectId`, `boardId`, `name`, `goal`, `state`, `startDate`, `endDate`, `startedAt`, `completedAt`, `createdBy`, and timestamps. Sprint issue records contain `id`, `sprintId`, `projectId`, `issueId`, `position`, `addedAt`.

Date validation rejects end before start. Only FUTURE sprints can be edited/deleted; deletion also requires removing all issues first. Starting requires both dates. Completing only changes state; backend does not move incomplete issues elsewhere. Adding an issue validates it belongs to the same project, rejects CLOSED target sprints and duplicates, and atomically removes its membership from other FUTURE/ACTIVE sprints before appending it to the requested sprint. Thus the backend supports at most one open sprint assignment per issue, and moving can transfer membership without a separate remove call. Reorder must contain all sprint issue IDs once. The controller exposes no independent backlog endpoint; project issue listing plus sprint detail membership records are the available data.

### 9.3 Integration gaps and UI status

- **Workspace scoping remains the release blocker:** Board and Sprint persist `projectId` but no `workspaceId`; their routes accept project/board/sprint identifiers only. The backend verifies project roles but cannot check selected workspace membership. The existing `/projects/{projectId}` route gate must remain until the Phase 2 project/workspace contract is deployed and checked on Board and Sprint lookup paths.
- **Board columns cannot be loaded:** the repository has `listColumns`, but the controller has no `GET /boards/{boardId}/columns`, and Board detail serializes only Board fields. Column create/reorder/update/delete endpoints exist, but a client cannot load current columns or recover confirmed order. Add a membership-guarded GET endpoint returning columns ordered by position before enabling column management or Kanban layout.
- **No dedicated Board issue endpoint:** clients can use the project Issue list with the supported `filterId` query and project status data. Filtering by a saved Board Filter is implemented in `IssueRepositoryImpl`; it scopes the filter to a Board in the supplied project. The Issue list query is pageable and returns `{items,total}`.
- **No Board drag/move endpoint:** Issue transitions use `POST /api/v1/issues/{issueId}/transition` with `{statusId}`. Board columns bind one project statusId; the Issue use case validates allowed category transitions. A Kanban drop may call transition only after the column status mapping is loaded and same-project association verified. Because columns cannot currently be listed, safe Board rendering/movement is blocked.
- **OpenAPI response schemas are incomplete:** Board and BoardColumn schemas exist, but Sprint GET, sprint issue list records, and some mutation response details are generic or unspecified. The source shapes above are verified; publish concrete response DTOs before generating client types.
- **Filters are expressible and applied to the Issue list**, but there is no separate filter execution endpoint or filter editor validation schema richer than the DTO/source rules listed above.

No Board/Sprint API client, data-fetching layer, or production UI was enabled in this phase because the selected workspace cannot be tied to the requested project, and the missing Board column listing independently prevents correct board loading/rollback. The previous project gate continues to protect all project child views. The audit records the exact backend changes needed; no backend source was modified.

