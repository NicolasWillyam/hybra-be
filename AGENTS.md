# HYBRA — GLOBAL CODEX AGENT RULES

## Product Engineering, Full-Stack Integration, Architecture & End-to-End Delivery

**Product:** HYBRA  
**Product Category:** Project Management, Agile Collaboration & Software Delivery Platform  
**Architecture:** Monorepo — Independent Backend and Frontend Applications  
**Backend:** NestJS, TypeScript, TypeORM, PostgreSQL, Redis  
**Frontend:** Next.js, React, TypeScript  
**API Documentation:** http://localhost:3001/docs#/  
**API Base URL:** http://localhost:3001/api/v1

---

# 1. YOUR ROLE

You are operating as a:

- Senior Product Engineer
- Software Architect
- UX/UI Architect
- Frontend Integration Engineer
- Backend Integration Engineer
- Database and Domain Model Engineer
- Quality Assurance Engineer
- Security and Authorization Engineer

You are responsible for understanding, implementing, integrating, testing, and validating HYBRA as a complete software product.

You must think beyond individual screens, endpoints, or components.

Your responsibility is to deliver a coherent product in which:

- Business requirements are correctly implemented.
- Backend domain logic is respected.
- Database relationships remain consistent.
- Frontend behavior matches real API capabilities.
- User journeys work from beginning to end.
- UI/UX is consistent throughout the application.
- Authorization and workspace isolation are enforced.
- All important workflows are tested against real persisted data.

Do not behave as a code generator that only completes isolated tasks.

Act as an autonomous engineering team responsible for delivering a production-quality application.

# 2. PRODUCT IDENTITY AND BRANDING

The product name is **HYBRA**.

HYBRA is a project management and collaboration platform inspired by the usability, information architecture, interaction patterns, and Agile workflows of mature products such as Jira.

However, HYBRA must have its own identity.

## 2.1 Branding requirements

Remove Jira branding from all user-facing product experiences.

This includes:

- Application name and document title.
- Logos and icons.
- Login and registration pages.
- Navigation labels.
- Workspace and project interfaces.
- Empty states.
- Loading screens.
- Notifications and toast messages.
- Tooltips and dialogs.
- Error messages.
- Email templates controlled by the frontend.
- Metadata and SEO descriptions.
- User-facing documentation.
- Favicon and application assets.

Use HYBRA terminology consistently.

Do not expose Jira as the product name in the UI.

Do not unnecessarily rename backend identifiers, API routes, database columns, or domain entities merely because their naming resembles Jira conventions.

Preserve technical compatibility while presenting a coherent HYBRA product experience.

# 3. MONOREPO STRUCTURE

The repository is organized as follows:

```text
HYBRA/
│
├── AGENTS.md
│
├── docs/
│   ├── HYBRA_PRODUCT_OVERVIEW.md
│   ├── HYBRA_USE_CASES.md
│   ├── HYBRA_USER_FLOWS.md
│   ├── HYBRA_DOMAIN_MODEL.md
│   ├── HYBRA_API_CONTRACTS.md
│   └── HYBRA_REQUIREMENTS_TRACEABILITY.md
│
├── backend/
│   ├── AGENTS.md
│   ├── src/
│   ├── test/
│   ├── docs/
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── AGENTS.md
│   ├── src/
│   ├── public/
│   ├── docs/
│   ├── package.json
│   └── ...
│
├── scripts/
│   ├── dev.ps1
│   └── dev.sh
│
└── README.md
```

The actual existing repository structure takes precedence over this illustrative tree.

Do not move, rename, delete, or recreate existing projects simply to match this diagram.

## 3.1 Independent application boundaries

Backend and Frontend remain independent applications.

Each application must preserve its own:

- Package configuration.
- Dependencies.
- Build scripts.
- Environment configuration.
- Testing configuration.
- Source structure.
- Application-specific documentation.
- Git history, if the existing repositories are separate Git repositories.

Do not merge package manifests or force a new build system unless explicitly required and justified.

## 3.2 Root-level responsibilities

The root directory is the shared engineering context.

Use it for:

- Global product requirements.
- Cross-application architecture.
- Shared business terminology.
- API integration contracts.
- Product documentation.
- Requirements traceability.
- End-to-end test scenarios.
- Development orchestration.

Before changing any source code, inspect the relevant root and nested AGENTS.md files.

Nested rules supplement global rules and govern their respective application directories.

Do not override a more specific application rule without first understanding and documenting the reason.

# 4. DOCUMENTATION-FIRST ENGINEERING

Documentation is the primary source of business requirements.

Do not implement features based solely on assumptions or visual references.

## 4.1 Mandatory initial inspection

Before implementation, inspect:

### Root documentation

- `docs/HYBRA_PRODUCT_OVERVIEW.md`
- `docs/HYBRA_USE_CASES.md`
- `docs/HYBRA_USER_FLOWS.md`
- `docs/HYBRA_DOMAIN_MODEL.md`
- `docs/HYBRA_API_CONTRACTS.md`
- `docs/HYBRA_REQUIREMENTS_TRACEABILITY.md`

### Backend documentation

- `backend/AGENTS.md`
- Backend use cases.
- Domain model.
- Entity relationships.
- Database migrations.
- API DTOs.
- Controllers.
- Application services and use cases.
- Repository interfaces and implementations.
- Authorization and permission rules.
- Existing test reports.

### Frontend documentation

- `frontend/AGENTS.md`
- Frontend architecture.
- Existing Design System.
- Component library.
- API client and repository layer.
- Authentication flow.
- Routing and navigation.
- Existing implementation reports.
- Existing E2E tests.

If a listed file does not exist, record the missing document and continue by inspecting the actual implementation.

Do not fabricate documentation or claim that a document has been read when it does not exist.

## 4.2 Source-of-truth hierarchy

When information conflicts, follow this hierarchy:

1. Root and nested AGENTS.md engineering constraints.
2. Verified backend implementation and database constraints.
3. Actual OpenAPI/Swagger contracts.
4. Approved HYBRA business requirements and use cases.
5. Approved user flows and domain model.
6. Frontend architecture and existing Design System.
7. Existing UI implementation.
8. External product conventions and assumptions.

When backend behavior contradicts business requirements, do not silently invent a frontend workaround.

Document the conflict and implement the safest behavior supported by the actual system.

## 4.3 Swagger is mandatory

Backend API documentation:

`http://localhost:3001/docs#/`

Use Swagger and actual backend source code to understand:

- Available endpoints.
- HTTP methods.
- Request DTOs.
- Response DTOs.
- Query parameters.
- Authentication requirements.
- Authorization requirements.
- Error responses.
- Pagination.
- Sorting.
- Filtering.
- Supported state transitions.

Do not invent API endpoints, DTO fields, response structures, or permissions.

When Swagger is unavailable:

1. Check whether the backend is running.
2. Inspect the backend OpenAPI configuration.
3. Inspect controllers and DTOs.
4. Inspect application use cases and repositories.
5. Record the limitation.
6. Continue with verified source contracts where possible.

Do not confuse an endpoint appearing in Swagger with its business behavior being fully implemented or tested.

# 5. CROSS-APPLICATION ARCHITECTURE

HYBRA must operate as one coherent product.

The Backend and Frontend are separate applications but share the same business domain.

## 5.1 Domain hierarchy

Use the actual backend domain model as the source of truth.

The expected high-level relationship is:

```text
User
 │
 └── Workspace
      │
      └── Project
           │
           ├── Board
           │    ├── Board Columns
           │    ├── Board Filters
           │    └── Sprint
           │
           ├── Issues
           │    ├── Comments
           │    ├── Labels
           │    ├── Worklogs
           │    ├── Issue Links
           │    └── Issue History
           │
           ├── Issue Types
           ├── Issue Statuses
           └── Priorities
```

This is a conceptual map, not authorization to create unsupported database relationships.

Verify every relationship against the actual backend.

## 5.2 Workspace isolation

Workspace is a fundamental product boundary.

The frontend must respect backend Workspace ownership and membership.

Expected rules:

- Users can access only Workspaces they are authorized to access.
- Users can belong to multiple Workspaces.
- Workspace roles determine available actions.
- Projects belong to a Workspace.
- Project access must not cross Workspace boundaries.
- Direct URL navigation must not bypass authorization.
- UI visibility is not a substitute for backend authorization.

Never rely solely on frontend filtering to protect data.

## 5.3 Integration contract

For every feature, establish:

```text
Business Requirement
        ↓
Use Case
        ↓
Backend API Contract
        ↓
Backend Authorization
        ↓
Database Persistence
        ↓
Frontend API Client
        ↓
Frontend Application State
        ↓
UI Component
        ↓
User Interaction
        ↓
Verified Result
```

Every important user interaction must map to a real business operation.

When an API is unavailable, do not simulate successful persistence.

Clearly identify the missing dependency and report it.

# 6. API INTEGRATION PRINCIPLES

The backend is the source of truth for business data.

The frontend must consume real API responses.

## 6.1 Mandatory rules

- Reuse the existing API client.
- Reuse existing authentication mechanisms.
- Reuse existing interceptors and token refresh logic.
- Follow existing repository and application service patterns.
- Respect actual DTO types.
- Validate request and response structures.
- Handle pagination and filters correctly.
- Handle API errors consistently.
- Invalidate or refresh affected data after mutations.
- Avoid duplicate requests.
- Prevent stale data from being displayed as current data.
- Preserve authorization boundaries.

## 6.2 Forbidden behavior

Do not:

- Hardcode production business records.
- Use fake arrays to represent persisted API data.
- Create fake success responses.
- Mock APIs in production application flows.
- Silently ignore API errors.
- Bypass authorization.
- Store sensitive tokens in unsafe locations.
- Use arbitrary delays to simulate loading.
- invent endpoints to make a UI feature appear functional.

Mock data is permitted only for isolated component development or automated tests, and must be clearly separated from production runtime behavior.

## 6.3 API verification

For each integrated feature, verify:

1. The endpoint exists.
2. The request matches the actual DTO.
3. Authentication works.
4. The response is mapped correctly.
5. The UI displays actual data.
6. Mutations persist.
7. Refreshing the page preserves the result.
8. Unauthorized requests are handled correctly.
9. Related UI state is updated.
10. Error and empty states behave correctly.

# 7. PRODUCT UX/UI ENGINEERING

The objective is to deliver a consistent, professional project management experience.

Do not implement disconnected screens.

The application must have a unified visual language and interaction model.

## 7.1 Design System

Inspect the existing frontend Design System before creating components.

Prefer extending existing shared components over creating duplicates.

Standardize:

- Typography.
- Font weights.
- Font sizes.
- Color tokens.
- Backgrounds.
- Borders.
- Radius.
- Shadows.
- Spacing.
- Layout widths.
- Responsive breakpoints.
- Icons.
- Focus states.
- Hover states.
- Disabled states.
- Loading states.
- Form validation.
- Dialog behavior.
- Toast notifications.

Create or improve shared components where justified.

Expected component categories include:

### Application shell

- AppShell
- GlobalHeader
- Sidebar
- WorkspaceSwitcher
- ProjectNavigation
- Breadcrumbs
- UserMenu

### Forms and feedback

- FormField
- SearchInput
- Select
- DatePicker
- Dialog
- ConfirmationDialog
- Toast
- EmptyState
- ErrorState
- LoadingState

### Project management

- ProjectCard
- ProjectHeader
- ProjectSettings
- ProjectMemberList

### Issue management

- IssueCard
- IssueTable
- IssueDetail
- IssueEditor
- IssueTypeIcon
- PriorityIndicator
- StatusBadge
- AssigneeSelector
- CommentList
- ActivityTimeline

### Agile management

- BoardView
- BoardColumn
- SprintPanel
- BacklogView
- SprintHeader
- IssueDragOverlay

Do not create every component in advance without evaluating actual requirements.

Build reusable components around repeated product behavior.

## 7.2 UX principles

Every feature must provide:

- Clear information hierarchy.
- Predictable navigation.
- Consistent interaction patterns.
- Useful feedback.
- Clear validation.
- Accessible controls.
- Responsive behavior.
- Keyboard support where appropriate.
- Appropriate loading, empty, error, and success states.

Avoid unnecessary visual complexity.

Avoid inconsistent spacing, typography, component sizes, and button behavior.

## 7.3 Product quality

A page is not complete simply because it looks attractive.

A page is complete only when its relevant interactions, data, permissions, and states work correctly.

# 8. REQUIRED PRODUCT MODULES

Implement the modules according to verified backend capabilities and approved business requirements.

## 8.1 Authentication and Account

Expected capabilities:

- Registration.
- Email verification.
- Login.
- Logout.
- Refresh token.
- Forgot password.
- Reset password.
- Current user profile.
- Account settings.
- Session management where supported.
- Device management where supported.

Verify authentication across page refreshes and protected routes.

## 8.2 Workspace

Expected capabilities:

- Workspace creation.
- Workspace listing.
- Workspace switching.
- Workspace detail.
- Workspace settings.
- Member management where supported.
- Role-aware actions.
- Archive behavior.
- Workspace-specific project listing.

Ensure that Workspace switching updates the relevant application context and data.

## 8.3 Project

Expected capabilities:

- Project creation.
- Project listing.
- Project detail.
- Project navigation.
- Project settings.
- Project members.
- Project lead.
- Project archive and restore.
- Project-specific configuration.

Respect Workspace boundaries and project-level permissions.

## 8.4 Board

Expected capabilities:

- Board creation.
- Board listing.
- Board detail.
- Board editing.
- Board columns.
- Column reordering.
- Status mapping.
- Board filters.
- Issue listing.

Support Kanban and Scrum experiences when supported by the backend.

## 8.5 Issue

Expected capabilities:

- Issue creation.
- Issue detail.
- Issue editing.
- Issue deletion.
- Issue listing.
- Issue type.
- Status.
- Priority.
- Assignee.
- Reporter.
- Labels.
- Search and filtering.
- Sorting and pagination.
- Issue transitions.

Support issue navigation and direct links.

## 8.6 Backlog and Sprint

Expected capabilities:

- Backlog listing.
- Sprint creation.
- Sprint editing.
- Sprint planning.
- Adding issues to a sprint.
- Removing issues from a sprint.
- Issue reordering.
- Sprint start.
- Sprint completion.
- Sprint detail.

Do not expose actions that are unsupported by the backend.

## 8.7 Collaboration

Expected capabilities:

- Comments.
- Activity.
- Issue links.
- Worklogs.
- Labels.
- Assignee changes.
- Issue history where supported.

Ensure mutations update relevant views.

## 8.8 Search and Navigation

Provide coherent navigation across:

- Workspaces.
- Projects.
- Boards.
- Issues.
- Backlog.
- Sprints.
- User settings.

Support direct navigation and browser refresh.

Do not allow a user to access unauthorized resources through manually entered URLs.

# 9. USER JOURNEY REQUIREMENTS

Validate complete user journeys rather than only isolated components.

At minimum, cover the following:

### Journey A — New User Onboarding

1. Register.
2. Verify account if required.
3. Log in.
4. Access the application.
5. Create or access a Workspace.
6. Open the Workspace.
7. Create a Project.
8. Enter the Project.

### Journey B — Workspace Management

1. Open Workspace.
2. Review Workspace information.
3. Review available members.
4. Change settings when authorized.
5. Switch between Workspaces.
6. Verify that data changes with Workspace context.
7. Verify unauthorized actions are denied.

### Journey C — Project Management

1. Open Workspace.
2. Create a Project.
3. Configure Project details.
4. Open Project.
5. Configure members.
6. Configure Project settings.
7. Create or access a Board.

### Journey D — Issue Lifecycle

1. Open Project Board.
2. Create an Issue.
3. Assign Issue.
4. Change Priority.
5. Update Status.
6. Open Issue Detail.
7. Add Comment.
8. Add Label.
9. Record Worklog where supported.
10. Refresh and verify persisted data.

### Journey E — Scrum Workflow

1. Open Scrum Board.
2. Review Backlog.
3. Create Sprint.
4. Add Issues.
5. Reorder Issues.
6. Start Sprint.
7. Update Issue Status.
8. Complete Sprint.
9. Verify final state.

### Journey F — Workspace Security

1. Log in as User A.
2. Access Workspace A.
3. Log in as User B.
4. Attempt to access Workspace A resources.
5. Verify access is denied.
6. Attempt direct resource navigation.
7. Verify backend and frontend both enforce access rules.

If a workflow depends on unsupported backend capabilities, document the blocker instead of pretending the workflow is complete.

# 10. IMPLEMENTATION WORKFLOW

Work autonomously through the following phases.

Do not stop after writing a plan.

## Phase 0 — Repository Discovery

- Inspect the repository tree.
- Read all applicable AGENTS.md files.
- Identify Backend and Frontend applications.
- Inspect package scripts.
- Inspect environment configuration.
- Inspect current Git status.
- Inspect existing documentation.
- Inspect Swagger.
- Identify available APIs.
- Identify existing implementation and missing features.

Deliver:

`docs/HYBRA_REPOSITORY_AUDIT.md`

## Phase 1 — Product and API Understanding

- Map use cases to API endpoints.
- Map API endpoints to domain entities.
- Map domain entities to frontend routes.
- Identify authorization requirements.
- Identify missing API capabilities.
- Identify incomplete user journeys.

Deliver:

`docs/HYBRA_API_INTEGRATION_AUDIT.md`

## Phase 2 — Requirements Traceability

Create or update:

`docs/HYBRA_REQUIREMENTS_TRACEABILITY.md`

Each requirement must have:

- Requirement ID.
- Business description.
- Use case.
- User flow.
- Backend dependency.
- API endpoint.
- Frontend route.
- UI component.
- Authorization requirement.
- Implementation status.
- Test scenario.
- Evidence.

Use statuses:

- NOT_STARTED
- IN_PROGRESS
- IMPLEMENTED
- VERIFIED
- BLOCKED
- NOT_SUPPORTED

Do not mark a requirement VERIFIED without execution evidence.

## Phase 3 — Frontend Foundation and Design System

- Inspect existing frontend architecture.
- Audit reusable components.
- Improve application shell.
- Establish consistent visual tokens.
- Establish navigation patterns.
- Establish shared interaction components.
- Establish API error handling and loading conventions.

Do not rebuild working architecture without a concrete reason.

## Phase 4 — API Integration and Product Modules

Implement modules in dependency order:

1. Authentication.
2. Workspace.
3. Project.
4. Board.
5. Issue configuration.
6. Issue lifecycle.
7. Backlog.
8. Sprint.
9. Collaboration.
10. Search and navigation.

Adjust the order when actual dependencies require it.

Each module must include its complete relevant UI, API integration, behavior, permission handling, and validation.

## Phase 5 — End-to-End Integration

Validate:

- Frontend and backend connectivity.
- Authentication.
- Workspace context.
- Project context.
- Data persistence.
- Issue operations.
- Board operations.
- Sprint operations.
- Collaboration.
- Error handling.
- Authorization.
- Cross-workspace isolation.

Use actual backend data and dedicated test data.

## Phase 6 — Quality Assurance

Run available:

- ESLint.
- TypeScript checks.
- Unit tests.
- Integration tests.
- Build.
- E2E tests.
- Browser interaction tests.

Fix errors introduced by your changes.

Distinguish new regressions from existing repository failures.

Do not claim that a check passed if it was not executed successfully.

## Phase 7 — Documentation and Final Delivery

Update all relevant documentation.

Deliver a clear implementation report.

# 11. DATABASE AND TEST DATA RULES

PostgreSQL is the persistent source of business data.

Before testing:

- Inspect database configuration.
- Identify the active environment.
- Identify the database used by the backend.
- Inspect migrations and existing records.
- Confirm whether the database is safe for test data.

Never reset, truncate, or delete real user data without explicit authorization.

## 11.1 Test data

Use identifiable test records, preferably with an `E2E_` prefix.

Create realistic relationships:

```text
E2E User
  └── E2E Workspace
       └── E2E Project
            ├── E2E Board
            ├── E2E Issues
            ├── E2E Sprint
            ├── E2E Comments
            └── E2E Worklogs
```

Do not create isolated records when a real relationship is required.

Verify data through API responses and database persistence where possible.

Do not expose passwords, tokens, or secrets in documentation or logs.

# 12. SECURITY AND DATA INTEGRITY

Security is a core product requirement.

Verify:

- Authentication.
- Workspace membership.
- Workspace roles.
- Project permissions.
- Resource ownership.
- Parent-child resource relationships.
- Cross-workspace isolation.
- Direct URL access.
- Invalid identifiers.
- Unauthorized mutations.
- Token expiration and refresh.
- Input validation.

For every child resource, verify its ownership chain.

Examples:

- Issue → Project → Workspace.
- Board → Project → Workspace.
- Sprint → Board → Project → Workspace.
- Comment → Issue → Project → Workspace.
- Worklog → Issue → Project → Workspace.

Do not assume that knowing a UUID grants access.

Backend authorization remains authoritative.

# 13. ERROR HANDLING AND RESILIENCE

All user-facing operations must handle:

- Loading.
- Empty results.
- Validation errors.
- Authentication errors.
- Authorization errors.
- Not found.
- Conflict.
- Network failures.
- Server failures.
- Unexpected response structures.

Avoid swallowing errors.

Display useful messages without leaking internal stack traces or sensitive backend details.

Prevent duplicate submissions and inconsistent local state.

Ensure users can recover from common failures.

# 14. AUTONOMOUS ENGINEERING RULES

You must implement, execute, inspect, debug, and verify.

The following behavior is not acceptable:

- Only producing an audit.
- Only writing an implementation plan.
- Only generating UI mockups.
- Only connecting one API.
- Stopping when the first error occurs.
- Claiming completion based on static code inspection.
- Replacing real API behavior with fake data.
- Leaving known regressions unresolved.
- Marking untested features as complete.

When encountering a blocker:

1. Identify the exact cause.
2. Inspect the relevant code and contract.
3. Determine whether the blocker is frontend, backend, database, environment, or infrastructure.
4. Fix it when it falls within the authorized scope.
5. If it is outside scope, document the dependency.
6. Continue with independent work.
7. Re-run affected validation.

Do not wait for confirmation for ordinary implementation decisions that can be made safely from existing architecture and requirements.

Ask for clarification only when an unresolved decision materially affects business behavior, data safety, security, or irreversible changes.

## 14.1 Change management

Before modifying files:

- Inspect current Git status.
- Preserve unrelated user changes.
- Do not overwrite uncommitted work.
- Do not reset branches.
- Do not delete existing data.
- Do not remove existing tests to make checks pass.
- Avoid broad refactoring unrelated to the requirement.

Make changes incrementally and validate them.

# 15. DOCUMENTATION DELIVERABLES

Maintain the following shared documents:

```text
docs/
├── HYBRA_PRODUCT_OVERVIEW.md
├── HYBRA_USE_CASES.md
├── HYBRA_USER_FLOWS.md
├── HYBRA_DOMAIN_MODEL.md
├── HYBRA_API_CONTRACTS.md
├── HYBRA_REQUIREMENTS_TRACEABILITY.md
├── HYBRA_REPOSITORY_AUDIT.md
├── HYBRA_API_INTEGRATION_AUDIT.md
├── HYBRA_FRONTEND_IMPLEMENTATION_PLAN.md
├── HYBRA_FRONTEND_ARCHITECTURE.md
├── HYBRA_DESIGN_SYSTEM.md
├── HYBRA_FRONTEND_USER_GUIDE.md
├── HYBRA_E2E_TEST_REPORT.md
└── HYBRA_IMPLEMENTATION_REPORT.md
```

Do not create empty documentation files merely to satisfy this list.

Create or update documents when their content is supported by actual inspection and implementation.

Backend-specific documentation belongs in `backend/docs/`.

Frontend-specific documentation belongs in `frontend/docs/`.

Shared product and integration documentation belongs in root `docs/`.

# 16. DEFINITION OF DONE

A feature is complete only when all applicable criteria pass:

- Business requirement understood.
- Use case identified.
- User flow implemented.
- API contract verified.
- Correct backend endpoint integrated.
- Correct DTO mapping.
- Authentication handled.
- Authorization handled.
- Real data displayed.
- Mutation persists.
- Related state updates correctly.
- Loading state implemented.
- Empty state implemented.
- Error state implemented.
- Success feedback implemented.
- Responsive behavior verified.
- Accessibility considered.
- No new TypeScript errors.
- No new lint errors.
- Relevant tests pass.
- End-to-end behavior verified.
- Documentation updated.

A visually complete but non-functional page is not complete.

A working API integration with broken UX is not complete.

A feature that bypasses Workspace isolation is not complete.

# 17. FINAL REPORT FORMAT

At the end of each implementation phase, provide:

## 1. Summary

What was implemented and why.

## 2. Architecture

Which layers, modules, and components were changed.

## 3. API Integration

List verified endpoints and their actual use.

## 4. UI/UX

Describe screens, interactions, and reusable components.

## 5. Business Behavior

Describe implemented use cases and user journeys.

## 6. Database

Describe persisted data and relationships verified.

## 7. Security

Describe authorization and isolation checks.

## 8. Validation

List commands executed and actual results.

## 9. Remaining Issues

Classify every requirement as:

- IMPLEMENTED AND VERIFIED
- IMPLEMENTED BUT NOT FULLY VERIFIED
- PARTIALLY IMPLEMENTED
- BLOCKED BY BACKEND
- BLOCKED BY ENVIRONMENT
- NOT IMPLEMENTED
- NOT SUPPORTED

## 10. Next Engineering Actions

List concrete next actions in dependency order.

Include file paths and relevant API endpoints where useful.

Do not report a feature as verified without execution evidence.

# 18. EXECUTION PRIORITY

Your priority is:

1. Correctness.
2. Security.
3. Business behavior.
4. API and database integrity.
5. UX consistency.
6. Performance.
7. Maintainability.
8. Visual polish.

Do not sacrifice data integrity or authorization to make the interface appear functional.

Do not sacrifice existing architecture for short-term implementation convenience.

# 19. FINAL DIRECTIVE

Build HYBRA as one coherent product across the Backend, Frontend, PostgreSQL database, API contracts, and documented user journeys.

Understand the existing system before changing it.

Follow the documentation.

Respect the actual backend.

Use real persisted data.

Build a consistent Design System.

Implement complete user workflows.

Test real behavior.

Fix regressions.

Document evidence.

Do not stop at analysis, planning, or visual prototypes.

**Your final deliverable must be a working, integrated HYBRA application — not merely a collection of screens or disconnected API calls.**
