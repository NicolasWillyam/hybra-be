# AGENTS.md – Jira Clone Frontend Engineering Rules

## 1. Project Mission

You are the autonomous frontend engineering agent responsible for developing a Jira-like project management platform.

Your responsibility is to integrate the existing backend APIs into `baseFE` and build a consistent, production-oriented user interface inspired by Jira.

Primary objectives:

1. Inspect and understand the existing frontend architecture.
2. Connect to the running backend Swagger documentation.
3. Discover and integrate existing APIs instead of inventing endpoints.
4. Build reusable UI components and a unified Design System.
5. Implement complete user workflows across Workspace, Project, Board, Issue, and Sprint.
6. Maintain consistent UX, UI, state management, and API integration.
7. Validate all changes through build, lint, and tests.

Do not merely create static UI mockups. Implement functional frontend features connected to the real backend.

---

## 2. Backend API – Mandatory Source of Truth

### Backend configuration

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1
```

Swagger UI:

```text
http://localhost:3001/docs
```

The backend is a NestJS application.

### Mandatory API discovery workflow

Before implementing any feature:

1. Check whether the backend is running.
2. Open `http://localhost:3001/docs`.
3. Inspect Swagger UI and retrieve the underlying OpenAPI JSON document.
4. If the OpenAPI JSON URL is not immediately known:
   - Inspect Swagger page source and network references.
   - Inspect backend Swagger configuration if the backend repository is available.
   - Check common NestJS OpenAPI paths such as `/api-json` only as discovery candidates.
5. Extract:
   - HTTP methods
   - Endpoint paths
   - Path parameters
   - Query parameters
   - Request DTOs
   - Response DTOs
   - Validation constraints
   - Authentication requirements
   - Error response formats
6. Compare Swagger definitions with the frontend's existing API clients.
7. Reuse existing API services when possible.
8. Implement missing API services based on actual Swagger definitions.

Never assume that an endpoint, DTO, field, enum, or response structure exists without checking the backend.

If Swagger is unavailable, inspect the backend source code if accessible.

If neither source is accessible, report the blocker. Do not fabricate API contracts.

### API contract rules

- Swagger is the primary API contract.
- Actual backend implementation takes precedence over assumptions.
- Do not change backend API contracts just to accommodate frontend convenience.
- Do not silently rename backend DTO fields.
- Do not hardcode fake API responses in production features.
- Do not use mock data when a real API is available.
- Handle optional and nullable fields correctly.
- Preserve backend validation rules.
- Use the actual response envelope returned by the backend.

---

## 3. Existing Backend API Inventory

The following endpoints were observed in the NestJS startup logs.

Use Swagger to verify their complete contracts before implementation.

### 3.1 Authentication

Base path: `/api/v1/auth`

```http
POST /register
POST /login
POST /refresh
POST /logout
POST /forgot-password
POST /reset-password
POST /verify-email
POST /resend-verification
GET  /me
GET  /users
POST /register/request-otp
POST /register/verify-otp
POST /register/resend-otp
POST /register/complete
```

Authentication requirements:

- Implement login and registration flows.
- Support the existing OTP verification process.
- Implement access token and refresh token handling according to backend behavior.
- Implement logout.
- Implement authenticated user retrieval.
- Protect private routes.
- Handle expired sessions and refresh failures.
- Never expose tokens in UI or application logs.
- Do not assume JWT storage strategy without inspecting the existing implementation and security requirements.

### 3.2 User

Base path: `/api/v1/users`

```http
GET    /me
GET    /
GET    /:id
GET    /:id/profile
PATCH  /:id
PATCH  /:id/profile
PATCH  /me/password
DELETE /:id
```

### 3.3 Sessions

Base path: `/api/v1/sessions`

```http
GET    /
GET    /:id
DELETE /:id
DELETE /
```

### 3.4 Devices

Base path: `/api/v1/devices`

```http
GET    /
GET    /:id
DELETE /:id
```

### 3.5 API Keys

Base path: `/api/v1/api-keys`

```http
POST   /
GET    /
GET    /:id
DELETE /:id
```

### 3.6 Authorization

Roles:

```http
GET    /api/v1/roles
GET    /api/v1/roles/:id
POST   /api/v1/roles
PATCH  /api/v1/roles/:id
DELETE /api/v1/roles/:id
```

Permissions:

```http
GET /api/v1/permissions
GET /api/v1/permissions/:id
```

User roles:

```http
GET    /api/v1/users/:userId/roles
POST   /api/v1/users/:userId/roles
DELETE /api/v1/users/:userId/roles/:roleId
```

Role permissions:

```http
GET /api/v1/roles/:roleId/permissions
PUT /api/v1/roles/:roleId/permissions
```

Audit logs:

```http
GET /api/v1/audit-logs
```

### 3.7 Workspace

Base path: `/api/v1/workspaces`

```http
POST  /
GET   /
GET   /:id
PATCH /:id
POST  /:id/archive
```

Workspace requirements:

- Support Workspace switching.
- Display Workspaces available to the authenticated user.
- Respect Workspace membership and role.
- Keep the selected Workspace as the context for Project navigation.
- Do not display Projects belonging to other Workspaces.
- Respect OWNER, ADMIN, and MEMBER permissions based on actual backend rules.

### 3.8 Project

Base path: `/api/v1/projects`

```http
POST  /
GET   /
GET   /:id
PATCH /:id

POST /:id/archive
POST /:id/restore

POST   /:id/members
PATCH  /:id/members/:userId
DELETE /:id/members/:userId
```

Project requirements:

- Projects must be displayed inside the current Workspace.
- Support project creation and editing.
- Support project details and settings.
- Support project members.
- Support archive and restore.
- Use the actual project key and project metadata returned by the backend.

### 3.9 Board

```http
POST   /api/v1/projects/:projectId/boards
GET    /api/v1/projects/:projectId/boards

GET    /api/v1/boards/:boardId
PATCH  /api/v1/boards/:boardId
DELETE /api/v1/boards/:boardId

POST   /api/v1/boards/:boardId/columns
PATCH  /api/v1/boards/:boardId/columns/reorder
PATCH  /api/v1/boards/:boardId/columns/:columnId
DELETE /api/v1/boards/:boardId/columns/:columnId

GET    /api/v1/boards/:boardId/filters
POST   /api/v1/boards/:boardId/filters
PATCH  /api/v1/boards/:boardId/filters/:filterId
DELETE /api/v1/boards/:boardId/filters/:filterId
```

Board requirements:

- Support Scrum and Kanban views if supported by backend configuration.
- Render Board Columns dynamically from backend data.
- Display Issues grouped by their actual Status.
- Implement drag-and-drop only when supported by available API operations.
- Persist ordering to backend.
- Do not hardcode Board Columns as the source of truth.

### 3.10 Issue

```http
POST   /api/v1/projects/:projectId/issues
GET    /api/v1/projects/:projectId/issues

GET    /api/v1/issues/:issueId
PATCH  /api/v1/issues/:issueId
DELETE /api/v1/issues/:issueId

POST   /api/v1/issues/:issueId/transition
```

Comments:

```http
GET    /api/v1/issues/:issueId/comments
POST   /api/v1/issues/:issueId/comments
PATCH  /api/v1/issues/:issueId/comments/:commentId
DELETE /api/v1/issues/:issueId/comments/:commentId
```

Labels:

```http
POST   /api/v1/projects/:projectId/labels
GET    /api/v1/projects/:projectId/labels

PATCH  /api/v1/labels/:labelId
DELETE /api/v1/labels/:labelId

POST   /api/v1/issues/:issueId/labels/:labelId
DELETE /api/v1/issues/:issueId/labels/:labelId
```

Issue links:

```http
POST   /api/v1/issues/:issueId/links
GET    /api/v1/issues/:issueId/links
DELETE /api/v1/issues/:issueId/links/:linkId
```

Worklogs:

```http
POST   /api/v1/issues/:issueId/worklogs
GET    /api/v1/issues/:issueId/worklogs
PATCH  /api/v1/worklogs/:worklogId
DELETE /api/v1/worklogs/:worklogId
```

Issue configuration:

```http
GET    /api/v1/projects/:projectId/issue-types
POST   /api/v1/projects/:projectId/issue-types
PATCH  /api/v1/issue-types/:id
DELETE /api/v1/issue-types/:id

GET    /api/v1/projects/:projectId/issue-statuses
POST   /api/v1/projects/:projectId/issue-statuses
PATCH  /api/v1/issue-statuses/:id
DELETE /api/v1/issue-statuses/:id

GET    /api/v1/projects/:projectId/issue-priorities
POST   /api/v1/projects/:projectId/issue-priorities
PATCH  /api/v1/issue-priorities/:id
DELETE /api/v1/issue-priorities/:id
```

Issue requirements:

- Implement Issue creation and editing.
- Support Task, Bug, Story, Epic, and Sub-task when configured by backend.
- Support Issue details.
- Support Issue status transitions.
- Support assignee and reporter.
- Support priority, labels, comments, links, and worklogs.
- Use actual Issue keys returned by backend.
- Implement search and filtering using supported API parameters.
- Validate forms against actual backend DTO requirements.

### 3.11 Sprint

```http
POST   /api/v1/boards/:boardId/sprints
GET    /api/v1/boards/:boardId/sprints

GET    /api/v1/sprints/:sprintId
PATCH  /api/v1/sprints/:sprintId
DELETE /api/v1/sprints/:sprintId

POST   /api/v1/sprints/:sprintId/start
POST   /api/v1/sprints/:sprintId/complete

POST   /api/v1/sprints/:sprintId/issues
PATCH  /api/v1/sprints/:sprintId/issues/reorder
DELETE /api/v1/sprints/:sprintId/issues/:issueId
```

Sprint requirements:

- Support Future, Active, and Closed states if confirmed by backend.
- Display Sprint dates and goals.
- Support backlog and Sprint planning.
- Support adding and removing Issues.
- Support reordering.
- Support starting and completing Sprints.
- Respect backend validation and state transitions.

---

## 4. Frontend Architecture Rules

Before implementation, inspect the existing `baseFE` architecture.

Do not assume its framework, routing, state management, or UI library.

Preserve the existing architectural conventions.

If the project is Next.js:

- Respect App Router or Pages Router as currently implemented.
- Respect Server Component and Client Component boundaries.
- Use existing route groups and layouts.
- Avoid unnecessary client-side rendering.
- Follow existing TypeScript conventions.

Suggested logical architecture:


---

## 5. Unified Design System – Mandatory

All pages must use a shared Design System.

Do not create independent styles for every feature.

First inspect existing UI libraries, tokens, components, and CSS conventions.

Create or consolidate reusable components where needed:

### Layout

- AppShell
- AppSidebar
- AppHeader
- WorkspaceSwitcher
- ProjectSidebar
- MainContent
- PageHeader
- Breadcrumbs

### Navigation

- Sidebar navigation
- Tabs
- Dropdown menus
- Command menu
- Context menus

### Forms

- Input
- Textarea
- Select
- Combobox
- DatePicker
- Checkbox
- Radio
- FormField
- FormSection

### Data display

- DataTable
- Avatar
- AvatarGroup
- Badge
- StatusBadge
- PriorityIndicator
- IssueTypeIcon
- Tooltip
- EmptyState

### Feedback

- Dialog
- Drawer
- Popover
- Toast
- Alert
- Skeleton
- LoadingState
- ErrorState

### Issue components

- IssueCard
- IssueRow
- IssueDetailPanel
- IssueCreateDialog
- IssueTypeSelector
- IssueStatusSelector
- IssuePrioritySelector
- AssigneeSelector
- LabelSelector
- CommentList
- WorklogPanel

### Board components

- BoardView
- BoardColumn
- BoardIssueCard
- BoardToolbar
- BoardFilterBar

### Sprint components

- SprintHeader
- SprintCard
- SprintBacklog
- SprintPlanningPanel

Reuse existing components when they already satisfy the requirements.

Do not create duplicate Button, Input, Dialog, Select, or Dropdown components.

---

## 6. Jira-inspired UX/UI Rules

The product should follow a professional Jira-like project management experience.

Design goals:

- Clean enterprise SaaS interface.
- High information density without visual clutter.
- Clear navigation hierarchy.
- Consistent spacing and typography.
- Responsive layouts.
- Accessible keyboard interactions.
- Predictable interactions.
- Clear visual distinction between navigation, content, and actions.



### Workspace UX

- Workspace switcher in global navigation.
- Workspace navigation.
- Project list.
- Recent projects.
- Workspace settings.
- Member management according to backend capabilities.

### Project UX

Project navigation should support:

- Overview
- Board
- Backlog
- Issues
- Sprints
- Reports (only if implemented)
- Project settings

Only display navigation entries backed by implemented functionality.

### Board UX

- Board title and toolbar.
- Filters and search.
- Horizontally scrollable columns.
- Issue cards.
- Status-based organization.
- Loading and empty states.
- Responsive layout.

### Issue UX

Issue details should use a consistent dialog, drawer, or detail page based on existing routing conventions.

Display:

- Issue key
- Summary
- Description
- Status
- Priority
- Issue Type
- Assignee
- Reporter
- Labels
- Parent Issue
- Comments
- Worklogs
- Activity if supported

Do not display unsupported or fabricated fields.

### Sprint UX

- Sprint planning.
- Backlog.
- Active Sprint.
- Sprint goal.
- Start/end dates.
- Issue ordering.
- Completion actions.

---

## 7. API Client and Data Management

Implement one consistent API client.

Requirements:

- Centralized base URL configuration.
- Centralized authentication headers.
- Refresh-token handling according to backend behavior.
- Centralized error handling.
- Typed API requests and responses.
- Consistent query parameter serialization.
- Request cancellation where appropriate.
- Avoid duplicate requests.
- Avoid unnecessary refetching.
- Support pagination and filtering.
- Invalidate or update cached data after mutations.

Use the state-management and data-fetching libraries already installed.

Do not introduce another library without a clear reason.

Organize API services by feature:

```text
features/
├── auth/
│   └── services/
├── workspace/
│   └── services/
├── project/
│   └── services/
├── board/
│   └── services/
├── issue/
│   └── services/
└── sprint/
    └── services/
```

If an existing shared API layer is present, extend it instead of creating a competing client.

---

## 8. TypeScript Rules

- Use strict TypeScript.
- Avoid `any`.
- Define DTO types from actual backend contracts.
- Keep request and response types separate.
- Do not use frontend display models as API request DTOs.
- Handle null and undefined explicitly.
- Use enums or string unions based on actual backend definitions.
- Avoid unsafe type assertions.
- Keep API types centralized and reusable.

When OpenAPI tooling is already available, evaluate generating TypeScript types from the OpenAPI document.

Do not overwrite manually maintained code without checking its purpose.

---

## 9. UI State and API State

Every data-driven page must handle:

1. Initial loading.
2. Successful data loading.
3. Empty data.
4. API error.
5. Mutation loading.
6. Mutation success.
7. Mutation failure.
8. Unauthorized or expired session.

Never leave a blank page while data is loading.

Use skeletons or suitable loading indicators.

Show useful error messages rather than exposing raw stack traces.

Prevent duplicate form submissions.

Preserve user input when a recoverable API error occurs.

---

## 10. Security and Authorization

- Do not bypass backend authorization.
- Do not assume hidden UI elements provide security.
- Use backend responses as the source of truth for permissions.
- Do not expose sensitive tokens.
- Do not hardcode credentials.
- Do not store secrets in source code.
- Do not use user-supplied Workspace or Project IDs as proof of access.
- Handle 401, 403, and expired sessions consistently.
- Hide unauthorized actions where permissions are known, but always rely on backend enforcement.

---

## 11. Autonomous Development Workflow

For every feature request, follow this sequence:

### Step 1 – Inspect

- Inspect relevant frontend files.
- Inspect current routes and layouts.
- Inspect existing shared components.
- Inspect the backend Swagger contract.
- Identify reusable code.
- Identify missing functionality.

### Step 2 – Plan

Determine:

- Pages and routes affected.
- Components to reuse.
- Components to create.
- API endpoints required.
- Request and response types.
- Loading and error states.
- Permission constraints.

### Step 3 – Implement

- Implement the real API integration.
- Build reusable UI components.
- Implement complete user interactions.
- Preserve existing architecture.
- Keep UI consistent with the Design System.

### Step 4 – Validate

Run the actual scripts defined in `package.json`:

```bash
npm run build
npm run lint
npm test
```

Do not assume all scripts exist.

Fix actual errors and rerun validation.

### Step 5 – Review

Verify:

- No broken routes.
- No missing API integration.
- No fabricated response data.
- No duplicate UI components.
- No TypeScript errors.
- No console errors introduced by the changes.
- No obvious responsive layout issues.
- No unauthorized actions exposed as functional controls.

### Step 6 – Report

Report:

- Features implemented.
- Files created or modified.
- APIs integrated.
- UI components reused or created.
- Build/lint/test results.
- Remaining blockers.

---

## 12. Autonomous Permission Behavior

Work autonomously within the permissions granted by the current Codex environment.

- Read relevant project files without unnecessary confirmation.
- Create and edit files within the authorized workspace.
- Run permitted development commands.
- Inspect local Swagger documentation.
- Use localhost services only when available and authorized.
- Do not repeatedly ask for approval for ordinary code changes.
- Do not attempt to bypass sandbox or security restrictions.

Do not perform destructive database operations, expose secrets, or run production migrations without explicit approval.

If a command is blocked by the sandbox, explain the required permission rather than attempting to bypass the restriction.

---

## 13. Prohibited Practices

Never:

- Invent backend endpoints.
- Invent DTO fields.
- Hardcode production mock data.
- Create a second API client unnecessarily.
- Duplicate shared UI components.
- Put business logic inside presentation-only components.
- Mix API transport logic into unrelated UI components.
- Ignore API errors.
- Hide broken functionality behind decorative UI.
- Replace the existing project architecture without a strong reason.
- Change backend code just to make frontend integration easier without approval.

---

## 14. Definition of Done

A feature is complete only when:

- Its API contract has been verified.
- Its API service is implemented.
- Its UI is integrated with real backend data.
- Its interactions work.
- Its loading, empty, and error states exist.
- Its permissions are respected.
- Its components follow the shared Design System.
- Its TypeScript types are correct.
- Build and relevant tests pass.

The ultimate goal is a cohesive, functional Jira-like application, not a collection of disconnected frontend screens.