# HYBRA

### A Unified Workspace for Modern Team Collaboration

HYBRA is a project management and collaboration platform designed to help teams organize Workspaces, manage Projects, coordinate Issues, and run Agile workflows in one environment.

The platform provides workspace management, project organization, Kanban boards, issue tracking, backlog management, sprint planning, and team collaboration through a modern web application backed by a modular REST API.

---

## Table of Contents

- [1. Product Overview](#1-product-overview)
- [2. Key Features](#2-key-features)
- [3. System Architecture](#3-system-architecture)
- [4. Technology Stack](#4-technology-stack)
- [5. Repository Structure](#5-repository-structure)
- [6. Prerequisites](#6-prerequisites)
- [7. Environment Configuration](#7-environment-configuration)
- [8. Getting Started](#8-getting-started)
- [9. Running the Full System](#9-running-the-full-system)
- [10. Application URLs](#10-application-urls)
- [11. Database and Infrastructure](#11-database-and-infrastructure)
- [12. Development Workflow](#12-development-workflow)
- [13. Testing and Quality Assurance](#13-testing-and-quality-assurance)
- [14. Architecture and Engineering Principles](#14-architecture-and-engineering-principles)
- [15. Documentation](#15-documentation)
- [16. Troubleshooting](#16-troubleshooting)
- [17. Contribution Guidelines](#17-contribution-guidelines)

---

## 1. Product Overview

HYBRA provides an integrated environment for managing teams, projects, and development workflows.

### Product Objectives

- Centralize team collaboration within Workspaces.
- Organize projects and project resources.
- Support Agile and Kanban-based development workflows.
- Improve issue visibility and work tracking.
- Provide consistent permission management and secure resource access.
- Deliver a scalable and maintainable full-stack architecture.

### Core Domain Hierarchy

```text
HYBRA
│
└── User
     │
     ├── Workspace A
     │    ├── Workspace Members
     │    ├── Project A
     │    │    ├── Board
     │    │    ├── Backlog
     │    │    ├── Sprint
     │    │    └── Issues
     │    │
     │    └── Project B
     │
     └── Workspace B
          └── Project C
```

### Main Business Concepts

| Concept          | Description                                      |
| ---------------- | ------------------------------------------------ |
| User             | An authenticated platform user                   |
| Workspace        | A collaboration and resource isolation boundary  |
| Workspace Member | A user who belongs to a Workspace                |
| Project          | A work container inside a Workspace              |
| Project Member   | A user participating in a Project                |
| Board            | A visual representation of Project work          |
| Issue            | A trackable unit of work                         |
| Sprint           | A time-boxed Agile iteration                     |
| Backlog          | A prioritized collection of work items           |
| Comment          | A collaboration message associated with an Issue |
| Worklog          | A record of time spent working on an Issue       |

---

## 2. Key Features

HYBRA is organized around the following product capabilities.

### Authentication and Account Management

- User registration and login.
- JWT-based authentication.
- Token refresh and logout.
- Email verification.
- Password recovery.
- User profile management.
- Session and device management where supported.

### Workspace Management

- Create and manage Workspaces.
- View accessible Workspaces.
- Switch between Workspaces.
- Manage Workspace ownership and membership.
- Support Workspace-level roles.

Workspace roles:

| Role   | Responsibility                                     |
| ------ | -------------------------------------------------- |
| OWNER  | Full Workspace ownership and owner-only operations |
| ADMIN  | Workspace administration                           |
| MEMBER | Standard Workspace participation                   |

A user can own at most one Personal Workspace and may participate in multiple Workspaces.

### Project Management

- Create and update Projects.
- Organize Projects inside Workspaces.
- Manage Project members.
- Archive and restore Projects.
- Configure Project-level settings.

Project keys are unique within their Workspace.

### Board and Issue Management

- Create and configure Boards.
- Manage Board columns.
- Display Issues by workflow status.
- Create, update, and manage Issues.
- Assign Issues to users.
- Configure Issue priorities, statuses, and types.
- Manage labels and Issue relationships.

### Agile Workflows

- Backlog management.
- Sprint creation and configuration.
- Sprint planning.
- Adding and removing Issues from Sprints.
- Reordering Sprint Issues.
- Starting and completing Sprints.

### Collaboration

- Issue comments.
- Worklogs.
- Project member collaboration.
- Role-aware interactions.
- Activity and audit information where supported.

> Feature availability depends on the actual backend implementation and verified API contracts. The documentation does not imply that every listed capability is already production-ready.

---

## 3. System Architecture

HYBRA is organized as a monorepo containing two independently runnable applications.

```text
                    HYBRA PLATFORM
                          |
             +------------+------------+
             |                         |
             v                         v
       FRONTEND APP               BACKEND API
         Next.js                    NestJS
             |                         |
             |      HTTP / REST        |
             +-------------------------+
                          |
             +------------+------------+
             |                         |
             v                         v
        PostgreSQL                  Redis
        Persistence                 Cache
```

### Architecture Responsibilities

| Application | Responsibility                                                       |
| ----------- | -------------------------------------------------------------------- |
| Frontend    | UI, user interactions, client-side navigation, API consumption       |
| Backend     | Business logic, authentication, authorization, validation, REST APIs |
| PostgreSQL  | Persistent relational data                                           |
| Redis       | Cache and other configured transient infrastructure needs            |

### Frontend Architecture

The frontend follows a layered architecture to separate:

- Presentation.
- Application use cases.
- Domain models.
- Infrastructure and API communication.
- Shared components and utilities.

### Backend Architecture

The backend follows modular Domain-Driven Design and Clean Architecture principles.

Its main responsibilities include:

- Domain and application logic.
- API presentation and request validation.
- Database repositories and persistence.
- Authentication and authorization.
- Workspace-level data isolation.

### Resource Ownership and Isolation

Workspace is the primary isolation boundary for project-related resources.

The backend must validate resource ownership through the complete parent relationship.

Examples:

```text
Issue
 └── Project
      └── Workspace

Sprint
 └── Board
      └── Project
           └── Workspace

Comment
 └── Issue
      └── Project
           └── Workspace
```

The frontend must not be treated as the security boundary. Backend authorization is authoritative.

---

## 4. Technology Stack

The following table describes the intended technology categories. Exact versions must be taken from the application manifests and lockfiles.

| Layer              | Technology                                    |
| ------------------ | --------------------------------------------- |
| Frontend Framework | Next.js                                       |
| UI Library         | React                                         |
| Frontend Language  | TypeScript                                    |
| Backend Framework  | NestJS                                        |
| Backend Language   | TypeScript                                    |
| Database           | PostgreSQL                                    |
| ORM                | TypeORM                                       |
| Cache              | Redis                                         |
| Authentication     | JWT                                           |
| API Documentation  | Swagger / OpenAPI                             |
| Architecture       | Layered Architecture, DDD, Clean Architecture |
| Version Control    | Git                                           |

See the individual application READMEs for detailed setup and implementation information.

- [Frontend README](./frontend/README.md)
- [Backend README](./backend/README.md)

---

## 5. Repository Structure

```text
HYBRA/
│
├── AGENTS.md
├── README.md
│
├── docs/
│   ├── HYBRA_PRODUCT_OVERVIEW.md
│   ├── HYBRA_USE_CASES.md
│   ├── HYBRA_USER_FLOWS.md
│   ├── HYBRA_DOMAIN_MODEL.md
│   ├── HYBRA_API_CONTRACTS.md
│   ├── HYBRA_REQUIREMENTS_TRACEABILITY.md
│   └── ...
│
├── frontend/
│   ├── AGENTS.md
│   ├── README.md
│   ├── package.json
│   ├── public/
│   ├── src/
│   └── ...
│
├── backend/
│   ├── AGENTS.md
│   ├── README.md
│   ├── package.json
│   ├── src/
│   ├── test/
│   └── ...
│
└── scripts/
    ├── dev.ps1
    └── dev.sh
```

### Directory Responsibilities

| Path        | Description                                                 |
| ----------- | ----------------------------------------------------------- |
| `AGENTS.md` | Global engineering and Codex agent instructions             |
| `docs/`     | Shared product, architecture, domain, and API documentation |
| `frontend/` | Next.js frontend application                                |
| `backend/`  | NestJS backend application                                  |
| `scripts/`  | Cross-application development and automation scripts        |
| `README.md` | Main project overview and onboarding guide                  |

The repository may contain additional directories and files. Follow the actual source structure rather than forcing it to match this example.

---

## 6. Prerequisites

Install the following tools before starting development.

| Tool        | Purpose                                        |
| ----------- | ---------------------------------------------- |
| Git         | Source control                                 |
| Node.js     | JavaScript/TypeScript runtime                  |
| pnpm or npm | Package management, based on project lockfiles |
| PostgreSQL  | Relational database                            |
| Redis       | Cache and infrastructure                       |
| VS Code     | Recommended development environment            |

Verify installations:

```bash
git --version
node --version
npm --version
```

If the repository uses pnpm:

```bash
pnpm --version
```

### Version Management

Use the Node.js version and package manager specified by the repository configuration.

Do not mix npm, pnpm, or yarn within the same application.

---

## 7. Environment Configuration

Both applications have independent environment configurations.

### Backend Environment

Create the backend environment file from its example:

```powershell
Copy-Item backend/.env.example backend/.env
```

Typical configuration categories:

- Application host and port.
- PostgreSQL connection.
- Redis connection.
- JWT configuration.
- CORS settings.
- Email provider configuration.

Check `backend/.env.example` and the backend configuration module for the exact required variables.

### Frontend Environment

Create the frontend environment file:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

Typical configuration categories:

- Backend API base URL.
- Frontend application URL.
- Authentication-related public configuration.
- Optional feature configuration.

Check `frontend/.env.example` and the frontend configuration module for the exact required variables.

### Environment Security

- Never commit `.env`, `.env.local`, or real credentials.
- Never expose backend secrets through public frontend environment variables.
- Do not reuse production credentials for local development.
- Keep environment-specific configuration separate.

If an application does not yet contain an `.env.example`, inspect its configuration before creating one.

---

## 8. Getting Started

The recommended local development startup order is:

1. Prepare PostgreSQL and Redis.
2. Configure backend environment variables.
3. Install backend dependencies.
4. Apply required database migrations.
5. Start the backend.
6. Configure frontend environment variables.
7. Install frontend dependencies.
8. Start the frontend.
9. Verify frontend-to-backend connectivity.

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd HYBRA
```

### Step 2: Install Backend Dependencies

```bash
cd backend
pnpm install
```

Use the package manager defined by the backend lockfile.

### Step 3: Configure Backend Environment

```powershell
Copy-Item .env.example .env
```

Configure PostgreSQL, Redis, JWT, and other required values.

### Step 4: Prepare the Database

Ensure PostgreSQL and Redis are running.

Inspect the backend scripts:

```bash
pnpm run
```

Use the configured TypeORM migration commands to inspect and apply pending migrations.

Do not reset, truncate, or drop an existing database as part of normal setup.

### Step 5: Start Backend

```bash
pnpm run start:dev
```

The backend is expected to expose:

```text
http://localhost:3001
```

Verify Swagger:

```text
http://localhost:3001/docs
```

### Step 6: Install Frontend Dependencies

Open a new terminal at the repository root:

```bash
cd frontend
pnpm install
```

### Step 7: Configure Frontend Environment

```powershell
Copy-Item .env.example .env.local
```

Configure the frontend API base URL to point to the local backend.

Expected local API base URL:

```text
http://localhost:3001/api/v1
```

### Step 8: Start Frontend

```bash
pnpm run dev
```

Open the local URL printed by Next.js, typically:

```text
http://localhost:3000
```

---

## 9. Running the Full System

There are two supported development approaches.

### Option A: Run Applications Separately

This is the recommended approach when debugging or developing individual applications.

**Terminal 1 — Backend**

```powershell
cd backend
pnpm install
pnpm run start:dev
```

**Terminal 2 — Frontend**

```powershell
cd frontend
pnpm install
pnpm run dev
```

PostgreSQL and Redis must be available before starting the backend.

### Option B: Run Through Root Scripts

The repository may provide root-level scripts for starting both applications.

Expected usage:

**Windows PowerShell**

```powershell
.\scripts\dev.ps1
```

**Linux / macOS**

```bash
chmod +x ./scripts/dev.sh
./scripts/dev.sh
```

These commands should only be used once the corresponding scripts have been implemented and validated.

The scripts should:

1. Check required runtime dependencies.
2. Verify that application directories exist.
3. Start the backend and frontend in separate processes.
4. Preserve application logs.
5. Handle process termination cleanly.
6. Avoid destructive database operations.

If the scripts are unavailable, use Option A.

### Recommended Startup Sequence

```text
PostgreSQL
    |
    v
Redis
    |
    v
Backend API
    |
    v
Frontend Application
```

---

## 10. Application URLs

Default local development addresses:

| Service     | URL                            |
| ----------- | ------------------------------ |
| Frontend    | `http://localhost:3000`        |
| Backend API | `http://localhost:3001/api/v1` |
| Swagger UI  | `http://localhost:3001/docs`   |
| PostgreSQL  | `localhost:5432`               |
| Redis       | `localhost:6379`               |

Ports may differ depending on environment configuration.

### API Documentation

Swagger is the primary reference for frontend API integration.

Use it to verify:

- Endpoint paths and HTTP methods.
- Request and response schemas.
- Authentication requirements.
- Authorization requirements.
- Pagination and filtering.
- Error responses.

Do not assume an API exists merely because a frontend screen requires it.

---

## 11. Database and Infrastructure

### PostgreSQL

PostgreSQL is the primary relational database.

It stores:

- Users and authentication-related data.
- Workspaces and Workspace memberships.
- Projects and Project memberships.
- Boards and board configuration.
- Issues and their relationships.
- Sprints.
- Comments and worklogs.
- Roles, permissions, and audit information.

### Redis

Redis is used for configured caching and transient infrastructure needs.

The actual usage depends on the implemented backend modules.

### Database Migration Rules

- Use TypeORM migrations.
- Review migration changes before applying them.
- Preserve existing data.
- Use a dedicated test database for integration and E2E tests.
- Avoid destructive schema operations.
- Verify foreign keys, indexes, constraints, and unique relationships.

### Workspace Isolation

Project-related data must remain associated with the correct Workspace.

Important relationships:

- A Project belongs to a Workspace.
- Workspace membership determines Workspace-level access.
- Project-level permissions determine access to Project operations.
- Child resources must inherit access restrictions through their parent resources.

---

## 12. Development Workflow

### Before Starting a Task

1. Read the root `AGENTS.md`.
2. Read the relevant application `AGENTS.md`.
3. Review product requirements and user flows.
4. Understand the existing implementation.
5. Verify API contracts when working across FE and BE.
6. Identify affected modules and dependencies.

### Frontend Development

```bash
cd frontend
```

Use the scripts defined in `frontend/package.json`.

Typical commands:

```bash
pnpm run dev
pnpm run lint
pnpm run build
pnpm run test
```

### Backend Development

```bash
cd backend
```

Use the scripts defined in `backend/package.json`.

Typical commands:

```bash
pnpm run start:dev
pnpm run lint
pnpm run test
pnpm run test:e2e
pnpm run build
```

Not every script is guaranteed to exist. Verify the actual scripts before running them.

### Full-Stack Feature Development

For features involving both applications:

1. Define the business requirements.
2. Identify the affected domain entities.
3. Verify or define the API contract.
4. Implement backend business logic and authorization.
5. Add or update database migrations if necessary.
6. Implement frontend domain and API integration.
7. Build the UI using shared Design System components.
8. Test the complete user journey.
9. Update API and product documentation.

---

## 13. Testing and Quality Assurance

HYBRA should be validated at multiple levels.

### Backend

- Unit tests.
- Repository and database integration tests.
- API tests.
- Authentication and authorization tests.
- Workspace isolation tests.
- End-to-end business workflow tests.

### Frontend

- Component tests.
- Hook and utility tests.
- Application use-case tests.
- API integration tests.
- Route and authentication tests.
- Responsive and accessibility checks.
- End-to-end user journey tests.

### Full-Stack E2E Scenarios

| Scenario            | Expected Result                                       |
| ------------------- | ----------------------------------------------------- |
| User authentication | User can authenticate and access authorized resources |
| Workspace creation  | User can create and access their Workspace            |
| Project creation    | Project is associated with the correct Workspace      |
| Board management    | Authorized users can manage Project Boards            |
| Issue lifecycle     | Issues can be created, updated, and transitioned      |
| Sprint planning     | Issues can be organized into Sprints                  |
| Collaboration       | Authorized users can collaborate on Issues            |
| Workspace isolation | Unauthorized cross-Workspace access is denied         |

### Quality Gates

Before merging:

- TypeScript checks should pass.
- Lint checks should pass.
- Relevant tests should pass.
- Production builds should succeed.
- API contracts should remain consistent.
- Authorization should be verified.
- No unrelated regressions should be introduced.

Document pre-existing failures separately from newly introduced failures.

---

## 14. Architecture and Engineering Principles

### Product Consistency

- Maintain HYBRA branding throughout the user-facing application.
- Follow consistent navigation and interaction patterns.
- Reuse shared components.
- Keep product terminology consistent.

### API-First Integration

- Backend API contracts are the integration source of truth.
- Do not invent endpoints or DTOs.
- Keep frontend API communication centralized.
- Handle API errors consistently.
- Avoid production-only mock repositories.

### Security

- Backend authorization is authoritative.
- Enforce Workspace isolation.
- Prevent insecure direct object references.
- Validate user permissions on every protected operation.
- Never expose secrets in frontend code.

### Maintainability

- Follow existing architectural conventions.
- Use strict TypeScript.
- Keep modules focused.
- Avoid unnecessary duplication.
- Document important architectural decisions.
- Preserve backward compatibility where possible.

### Database Integrity

- Maintain correct entity relationships.
- Use constraints and indexes appropriately.
- Use transactions for operations requiring atomicity.
- Avoid destructive migrations.
- Validate data ownership.

---

## 15. Documentation

Shared documentation belongs in the root `docs/` directory.

| Document                             | Purpose                                |
| ------------------------------------ | -------------------------------------- |
| [HYBRA_PRODUCT_OVERVIEW.md](./docs/HYBRA_PRODUCT_OVERVIEW.md) | Product vision, scope, and current capability status |
| [HYBRA_USE_CASES.md](./docs/HYBRA_USE_CASES.md) | Business use cases and evidence state |
| [HYBRA_USER_FLOWS.md](./docs/HYBRA_USER_FLOWS.md) | User journeys and workflow limitations |
| [HYBRA_DOMAIN_MODEL.md](./docs/HYBRA_DOMAIN_MODEL.md) | Domain ownership and database relationships |
| [HYBRA_API_CONTRACTS.md](./docs/HYBRA_API_CONTRACTS.md) | API integration contracts and evidence boundaries |
| [HYBRA_REQUIREMENTS_TRACEABILITY.md](./docs/HYBRA_REQUIREMENTS_TRACEABILITY.md) | Requirements-to-implementation mapping |
| [HYBRA_REPOSITORY_AUDIT.md](./docs/HYBRA_REPOSITORY_AUDIT.md) | Repository discovery and existing gaps |
| [HYBRA_API_INTEGRATION_AUDIT.md](./docs/HYBRA_API_INTEGRATION_AUDIT.md) | Frontend/backend integration findings |
| [HYBRA_E2E_TEST_REPORT.md](./docs/HYBRA_E2E_TEST_REPORT.md) | Phase 5 API and database test evidence |
| [HYBRA_IMPLEMENTATION_REPORT.md](./docs/HYBRA_IMPLEMENTATION_REPORT.md) | QA, Phase 7 documentation, password-recovery follow-up, and remaining actions |
| [HYBRA_DESIGN_SYSTEM.md](./docs/HYBRA_DESIGN_SYSTEM.md) | Frontend tokens and interaction conventions |

Application-specific documentation:

- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./backend/README.md)

Keep documentation synchronized with the actual implementation.

---

## 16. Troubleshooting

### Frontend Cannot Connect to Backend

Check:

1. Backend process is running.
2. Backend API URL is correct.
3. Frontend environment variables are configured.
4. CORS allows the frontend origin.
5. The backend is listening on the expected port.

### Swagger Is Unavailable

Check:

1. Backend startup logs.
2. Swagger initialization in the NestJS bootstrap.
3. The configured Swagger route.
4. Backend runtime errors.
5. Port conflicts.

### Database Connection Failed

Check:

1. PostgreSQL is running.
2. Database credentials are correct.
3. Database exists.
4. Network and port configuration are correct.
5. Pending migrations are understood and applied safely.

### Redis Connection Failed

Check:

1. Redis is running.
2. Host and port are correct.
3. Authentication settings match.
4. Backend Redis configuration is valid.

### TypeScript or Build Errors

Check:

1. Node.js version.
2. Package manager and lockfile consistency.
3. Installed dependencies.
4. TypeScript configuration.
5. Import casing and module resolution.
6. Existing repository errors versus newly introduced errors.

Do not bypass TypeScript or lint rules merely to make the build appear successful.

---

## 17. Contribution Guidelines

### Branching

Create focused branches for individual tasks.

Example:

```text
feature/workspace-management
feature/project-board
feature/issue-lifecycle
fix/authentication-flow
fix/workspace-isolation
```

Follow the team's actual Git naming convention if one is already established.

### Pull Request Expectations

Each pull request should include:

- Summary of changes.
- Business requirements addressed.
- Affected frontend and backend modules.
- API or database changes.
- Testing evidence.
- Screenshots for significant UI changes.
- Known limitations.
- Documentation updates.

### Definition of Done

A full-stack feature is complete when:

- Business requirements are satisfied.
- Backend behavior is implemented correctly.
- Database relationships and constraints are correct.
- API contracts are verified.
- Frontend integration uses real APIs.
- Authentication and authorization are enforced.
- UX states are handled.
- Relevant tests pass.
- No critical regressions remain.
- Documentation is updated.

---

## License

Add the applicable project license and ownership information when formally established.

---

**HYBRA — One Workspace. Connected Teams. Better Workflows.**
