# HYBRA API Contracts

**Updated:** 2026-12-20  
**Base URL:** `http://localhost:3001/api/v1`  
**Swagger:** `http://localhost:3001/docs#/`

Swagger and backend DTO/controller source are authoritative. This summary lists routes relevant to current product flows. A route's presence does not prove its frontend is complete. The Phase 5 E2E report contains the executed request and persistence evidence.

## Authentication and account

Protected routes use the existing bearer access token. Public authentication flows include:

| Operation | Endpoint | Request fields exercised or found in source | Evidence / notes |
|---|---|---|---|
| Register | `POST /auth/register` or OTP flow below | See DTOs and Swagger | Registration entry points exist. |
| Request registration code | `POST /auth/register/request-otp` | `email` | Existing backend E2E exercised the local development mail outbox. |
| Verify registration code | `POST /auth/register/verify-otp` | `email`, `otp` | Existing backend E2E exercised. |
| Complete registration | `POST /auth/register/complete` | Registration ticket and account fields per DTO | Existing backend E2E exercised. |
| Login | `POST /auth/login` | `email`, `password` | Phase 5 authenticated four isolated fixture users. |
| Refresh / logout | `POST /auth/refresh`, `POST /auth/logout` | Refresh request per DTO; logout requires bearer session | Existing E2E reports cover rotation and revocation. |
| Current user | `GET /users/me`, `GET /auth/me` | Bearer access token | Backend routes exist; browser refresh/current-user flow is not fully verified. |
| Forgot / reset password | `POST /auth/forgot-password`, `POST /auth/reset-password` | Email, then reset token and new password per DTO | Isolated API verification returned 202/204, revoked the old refresh token (401), and accepted the new password. The development-only E2E outbox is verified; external Resend delivery is not. |
| User profile | `GET/PATCH /users/:id/profile` | Profile DTO: `firstName`, `lastName`, `displayName`, `avatarUrl`, `phone`, `timezone`, `locale`, `dateOfBirth` | Authenticated self access or privileged user permission. GET returns 404 when no profile exists; authorized PATCH creates a missing profile. Isolated API persistence check passed; browser flow remains unverified. |

## Workspace and Project

| Operation | Endpoint | Contract notes | Phase 5 result |
|---|---|---|---|
| Create/list/read Workspace | `POST /workspaces`, `GET /workspaces`, `GET /workspaces/:id` | Creation uses a Workspace name; access is membership-scoped. | Creation and OWNER membership persisted; non-member read returned 403. |
| Manage Workspace members | `GET/POST /workspaces/:id/members`, `PATCH/DELETE /workspaces/:id/members/:userId` | Target must be a registered user; Workspace roles are separate from Project roles. | Member addition exercised. |
| Create/list/read Project | `POST /projects`, `GET /projects`, `GET /projects/:id` | Create requires `workspaceId`, `key`, `name`, and supported project configuration DTO fields. | Create and ownership verified; same-Workspace duplicate key returned 409; cross-Workspace read returned 403. |
| Manage Project members | `POST/PATCH/DELETE /projects/:id/members...` | Targets must have Workspace membership; Project roles are ADMIN, DEVELOPER, VIEWER. | Member addition exercised. |
| Read Issue configuration | `GET /projects/:id/issue-types`, `/issue-statuses`, `/issue-priorities` | Returned IDs must belong to that Project. | Read by E2E fixture. |

## Boards, Issues, collaboration, and Sprints

| Operation | Endpoint | Request or query fields | Phase 5 result |
|---|---|---|---|
| Create/list Board | `POST/GET /projects/:projectId/boards` | Create body used `name`, `type`, `isDefault`. | Created and ownership persisted. |
| Board columns and filters | `GET/POST /boards/:boardId/columns`, `PATCH /boards/:boardId/columns/reorder`, `GET/POST /boards/:boardId/filters` | Columns map `name`, `statusId`, `position`; filters use a Board-owned query. | Create, order, filter, and DB links verified. |
| List/create Issues | `GET/POST /projects/:projectId/issues` | List supports pagination, search, status, assignee, reporter, filter, sort, direction. Create fixture used `summary`, `issueTypeId`, `statusId`, `priorityId`. | Persisted; Issue keys were verified as Project-scoped. |
| Read/update/transition Issue | `GET/PATCH /issues/:issueId`, `POST /issues/:issueId/transition` | Transition uses a Project-owned `statusId`. | Read, summary update, assignment, and transition exercised. |
| Comments / Labels / Worklogs / Links | Routes under `/issues/:issueId/comments`, `/labels`, `/worklogs`, `/links`; labels are created under `/projects/:projectId/labels` | DTOs are defined by backend source; child IDs are checked against their actual parent. | Create/read/update operations and persisted relationships exercised. Cross-Project label assignment returned 400. |
| Sprint lifecycle | `/boards/:boardId/sprints`, `/sprints/:sprintId`, `/sprints/:sprintId/issues`, `/start`, `/complete` | Sprint creation accepts name and optional goal/dates; membership references Issue IDs. | Membership, ordering, start/complete timestamps persisted; unauthorized access returned 403. |

## Pagination and errors

- Project list accepts `offset`, `limit`, and `search` in the inspected frontend contract.
- Project Issue list accepts `offset`, `limit`, `search`, `statusId`, `assigneeId`, `reporterId`, `filterId`, `sort`, and `direction` in the inspected backend contract.
- Use actual DTO schemas and Swagger for exact response envelopes, validation rules, and all error cases. Some existing OpenAPI response schemas are generic; backend DTOs/controllers remain necessary for details.
- Verified Phase 5 errors: unauthenticated/unauthorized behavior is enforced on protected routes; tested non-member access returned 403, duplicate Project key returned 409, and a foreign-Project Label reference returned 400.

## Verification boundaries

The shared frontend HTTP client owns authentication headers and refresh handling. Frontend endpoints must continue to use that client. API E2E and direct PostgreSQL evidence are in [HYBRA E2E Test Report](HYBRA_E2E_TEST_REPORT.md); current UI/test gaps are in [Requirements Traceability](HYBRA_REQUIREMENTS_TRACEABILITY.md). Do not add frontend success states for routes that are unavailable or whose persistence has not been established.
