# HYBRA Frontend

Frontend application for **HYBRA**, a Jira-inspired project management platform focused on workspace collaboration, project management, Agile workflows, and issue tracking.

The frontend provides the user interface and interaction layer for HYBRA, integrating with the HYBRA Backend through authenticated REST APIs.

---

## 1. Overview

### Responsibilities

The frontend is responsible for:

- Authentication and account-related experiences.
- Workspace selection and management.
- Project creation and configuration.
- Project navigation and dashboards.
- Board and Kanban experiences.
- Issue creation, editing, and viewing.
- Backlog and Sprint planning.
- Comments and collaboration.
- Search, filtering, and navigation.
- Role-aware user experiences.
- Responsive layouts and accessible interactions.

### Product Principles

- HYBRA is the product identity. Do not expose Jira branding in user-facing interfaces.
- Maintain consistent interaction patterns across all modules.
- Prefer reusable components over duplicated UI implementations.
- Use real backend data for production workflows.
- Keep business rules and authorization authoritative on the backend.
- Provide meaningful loading, empty, error, and success states.

---

## 2. Technology Stack

| Category        | Technology                                     |
| --------------- | ---------------------------------------------- |
| Framework       | Next.js                                        |
| UI Library      | React                                          |
| Language        | TypeScript                                     |
| Styling         | Existing repository styling solution           |
| Components      | Existing shared UI component system            |
| Icons           | Lucide React                                   |
| API Integration | Shared HTTP client                             |
| Authentication  | Existing authentication context and token flow |
| Routing         | Next.js App Router                             |
| Testing         | Existing repository test tools                 |

> Refer to `package.json` and the actual source configuration for authoritative versions and dependencies.

---

## 3. Project Structure

The frontend follows a layered architecture to separate presentation, application behavior, domain models, and infrastructure.

```text
frontend/
├── public/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   └── layout.tsx
│   │
│   ├── application/
│   │   ├── use-cases/
│   │   ├── services/
│   │   └── hooks/
│   │
│   ├── domain/
│   │   ├── entities/
│   │   ├── repositories/
│   │   └── types/
│   │
│   ├── infrastructure/
│   │   ├── api/
│   │   ├── config/
│   │   ├── repositories/
│   │   └── services/
│   │
│   ├── presentation/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── features/
│   │   └── providers/
│   │
│   └── shared/
│       ├── constants/
│       ├── hooks/
│       ├── types/
│       └── utils/
│
├── docs/
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

This is a conceptual reference, not a mandatory directory layout. Preserve the actual architecture and conventions already established in the repository.

---

## 4. Architecture Principles

### Presentation Layer

Responsible for:

- Pages and layouts.
- Reusable UI components.
- Forms and dialogs.
- Tables, boards, and interactive views.
- Loading, empty, and error states.

Presentation components should not directly contain complex business rules or raw API implementation details.

### Application Layer

Responsible for:

- Use cases.
- Application workflows.
- Orchestration between domain and infrastructure.
- Application-level validation and state coordination.

### Domain Layer

Responsible for:

- Business entities.
- Domain types.
- Repository contracts.
- Business concepts and rules.

The domain layer should not depend on React or Next.js.

### Infrastructure Layer

Responsible for:

- HTTP communication.
- API clients.
- Repository implementations.
- Authentication token integration.
- External service integrations.

### Dependency Direction

Prefer the following dependency flow:

```text
Presentation
     |
     v
Application
     |
     v
Domain
     ^
     |
Infrastructure
```

Infrastructure implements the contracts defined by the domain or application layer.

Follow the existing dependency injection and composition-root conventions.

---

## 5. Prerequisites

Install:

- Node.js (use the repository-defined version).
- The package manager specified by the lockfile.
- Git.

Verify:

```bash
node --version
npm --version
```

If pnpm is used:

```bash
pnpm --version
```

---

## 6. Installation

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
pnpm install
```

Or, if the repository uses npm:

```bash
npm install
```

Do not mix package managers or create additional lockfiles.

---

## 7. Environment Configuration

Create the local environment file using the existing environment example.

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Typical configuration categories:

| Variable Category | Purpose                               |
| ----------------- | ------------------------------------- |
| API Base URL      | Backend API endpoint                  |
| Application URL   | Frontend application origin           |
| Authentication    | Existing authentication configuration |
| Feature Flags     | Optional feature configuration        |

For local development, the backend API is expected to be available at:

```text
http://localhost:3001/api/v1
```

The exact environment variable names must be taken from the existing configuration files.

Never expose private backend secrets in frontend environment variables.

Only variables intentionally exposed to the browser should use the appropriate public prefix supported by Next.js.

---

## 8. Running the Application

Start the development server using the existing package script.

```bash
pnpm run dev
```

Or:

```bash
npm run dev
```

Open the local application at the address printed by the development server.

### Backend Dependency

The frontend requires the HYBRA Backend for real business data and production workflows.

Backend API documentation:

```text
http://localhost:3001/docs
```

If the backend is unavailable, display a meaningful connection error rather than silently replacing production data with mock data.

---

## 9. Core Product Modules

### 9.1 Authentication

- Registration.
- Login.
- Logout.
- Session management.
- Token refresh.
- Email verification.
- Password recovery.

Authentication state must remain consistent across protected routes and application navigation.

### 9.2 Workspace

- List accessible Workspaces.
- Create Workspace.
- View Workspace details.
- Update Workspace information.
- Switch between Workspaces.
- Display Workspace members and roles where supported by the backend.
- Enforce role-aware UI behavior.

### 9.3 Project

- List Projects.
- Create and edit Projects.
- View Project details.
- Archive and restore Projects.
- Manage Project members where supported.
- Display Project information within the correct Workspace context.

### 9.4 Board

- View Project Boards.
- Create and configure Boards.
- Manage Board columns.
- Display Issues by status.
- Support board filtering and relevant interactions.

### 9.5 Issue

- Create and edit Issues.
- View Issue details.
- Assign Issues.
- Update priority and status.
- Manage labels.
- Add comments.
- Track worklogs.
- View issue relationships where supported.

### 9.6 Backlog and Sprint

- View Backlog.
- Create and manage Sprints.
- Add and remove Sprint Issues.
- Reorder Sprint Issues.
- Start and complete Sprints.
- Display Sprint progress and relevant metadata.

Only expose workflows that are supported by verified backend APIs.

---

## 10. Design System and UX Guidelines

HYBRA should deliver a consistent, professional project-management experience.

### Design System

Maintain shared definitions for:

- Colors and semantic tokens.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Layout breakpoints.
- Z-index layers.
- Icon sizing.
- Component variants.

### Shared Components

Prefer reusable components for:

- Buttons.
- Inputs.
- Selects.
- Dialogs and modals.
- Dropdown menus.
- Tabs.
- Tooltips.
- Tables.
- Avatars.
- Badges.
- Breadcrumbs.
- Sidebars.
- Navigation menus.
- Form validation.
- Empty states.
- Loading indicators.

Avoid introducing duplicate components when an existing shared component already satisfies the requirement.

### Interaction States

Every data-driven feature should consider:

- Initial loading.
- Empty results.
- Successful operations.
- Validation errors.
- API errors.
- Permission denied.
- Network failure.
- Disabled and pending states.

### Accessibility

- Use semantic HTML.
- Support keyboard navigation.
- Provide visible focus states.
- Associate form labels with inputs.
- Use accessible dialog and menu behavior.
- Provide meaningful accessible names for icon-only controls.
- Maintain sufficient contrast.

### Responsive Design

Ensure the application remains usable across:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Prioritize desktop productivity while keeping essential workflows usable on smaller screens.

---

## 11. API Integration Guidelines

All production data must come from verified backend APIs.

### API Integration Principles

- Reuse the shared HTTP client.
- Reuse the existing authentication context.
- Centralize API error handling.
- Keep API calls in the appropriate infrastructure/repository layer.
- Define and reuse TypeScript DTO types.
- Handle pagination, filtering, and sorting consistently.
- Refresh or invalidate relevant data after mutations.
- Prevent duplicate requests where appropriate.
- Handle expired sessions and unauthorized responses consistently.

### API Contract Verification

Before integrating a new feature:

1. Check the backend Swagger documentation.
2. Inspect the corresponding controller and DTO.
3. Verify the request and response structure.
4. Confirm authentication requirements.
5. Confirm authorization behavior.
6. Implement the integration using the verified contract.
7. Test against the running backend.

Swagger:

```text
http://localhost:3001/docs
```

Do not invent API endpoints, request fields, response fields, or business behavior.

### Mock Data Policy

Mock data is permitted for:

- Isolated UI development.
- Storybook or component previews, if configured.
- Automated tests.
- Explicitly isolated prototypes.

Mock data must not silently replace real backend data in production workflows.

If an API is unavailable, clearly communicate the limitation.

---

## 12. Workspace and Permission Awareness

The frontend must preserve Workspace context throughout navigation.

Examples:

```text
Workspace
   └── Project
        ├── Board
        ├── Backlog
        ├── Sprint
        └── Issues
```

Important rules:

- Do not assume a user can access every Workspace.
- Do not assume a user can access every Project.
- Do not rely on hidden buttons as the only authorization mechanism.
- Do not use client-provided IDs as proof of ownership.
- Handle backend `401`, `403`, and `404` responses appropriately.
- Refresh accessible resources when the user switches Workspace.

The backend remains the source of truth for authorization.

---

## 13. Testing and Quality Assurance

Use the existing scripts in `package.json`.

Common commands:

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run test
```

The actual available commands must be verified in the repository.

### Testing Priorities

- Component tests.
- Hook and utility tests.
- Application use-case tests.
- API integration tests.
- Authentication and protected-route tests.
- Form validation tests.
- Board and Issue interaction tests.
- Workspace switching tests.
- End-to-end user journey tests.

### Critical User Journeys

1. Register or log in.
2. Access an authorized Workspace.
3. Create a Project.
4. Open a Project Board.
5. Create and update an Issue.
6. Manage Backlog and Sprint workflows.
7. Collaborate through comments and assignments.
8. Switch Workspace.
9. Verify permission restrictions.

---

## 14. Development Workflow

Before implementing a feature:

1. Read the root and applicable nested `AGENTS.md` files.
2. Review product documentation and user flows.
3. Understand the existing frontend architecture.
4. Verify the backend API contract.
5. Identify reusable Design System components.
6. Implement the feature using the existing architecture.
7. Test loading, empty, error, and success states.
8. Run lint, typecheck, tests, and build.
9. Update documentation and requirements traceability.

### Coding Standards

- Use strict TypeScript.
- Avoid `any`.
- Prefer small and reusable components.
- Avoid unnecessary client-side rendering.
- Keep components focused.
- Separate business logic from UI rendering.
- Avoid duplicating API calls and data transformations.
- Follow existing naming conventions.
- Avoid breaking existing routes and workflows.
- Preserve existing user changes.

---

## 15. Definition of Done

A frontend feature is complete when:

- The feature meets its documented business requirements.
- The UI follows the HYBRA Design System.
- The feature integrates with verified backend APIs.
- Authentication and permission states are handled.
- Loading, empty, success, and error states are implemented.
- Forms have appropriate validation.
- Responsive and accessibility requirements are considered.
- TypeScript checks pass for the affected scope.
- Relevant lint and tests pass.
- No unrelated regressions are introduced.
- Documentation is updated.

Do not consider a feature complete merely because the UI looks correct.

---

## 16. Related Documentation

Refer to the repository root and `docs/` directory for:

- Product overview.
- Use cases.
- User flows.
- Domain model.
- API contracts.
- Requirements traceability.
- Frontend architecture.
- Design System guidelines.
- Frontend implementation plan.
- E2E test reports.

---

**HYBRA Frontend — A consistent, intuitive, and productive workspace for modern teams.**
