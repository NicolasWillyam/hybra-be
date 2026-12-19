# HYBRA Backend

Backend service for **HYBRA**, a Jira-inspired project management platform designed to support workspace management, project collaboration, Agile workflows, issue tracking, and team productivity.

This application provides RESTful APIs, authentication, authorization, business logic, and data persistence for the HYBRA frontend.

---

## 1. Overview

### Responsibilities

The backend is responsible for:

- User authentication and account management.
- Workspace creation, membership, and access management.
- Project lifecycle and project member management.
- Board and board column management.
- Issue creation, assignment, updates, and transitions.
- Sprint and backlog management.
- Comments, labels, issue links, and worklogs.
- Role-based access control (RBAC).
- Workspace-level data isolation.
- API validation, error handling, and data persistence.

### Technology Stack

| Category          | Technology                               |
| ----------------- | ---------------------------------------- |
| Runtime           | Node.js                                  |
| Language          | TypeScript                               |
| Framework         | NestJS                                   |
| Database          | PostgreSQL                               |
| ORM               | TypeORM                                  |
| Cache             | Redis                                    |
| Authentication    | JWT                                      |
| API Documentation | Swagger / OpenAPI                        |
| Architecture      | Domain-Driven Design, Clean Architecture |
| Testing           | Jest / NestJS Testing                    |

> Refer to `package.json` and the actual source configuration for the authoritative dependency versions.

---

## 2. Project Structure

The backend follows a modular architecture with clear separation between domain logic, application use cases, infrastructure, and API presentation.

```text
backend/
├── src/
│   ├── common/
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   ├── filters/
│   │   ├── pipes/
│   │   └── utils/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── workspaces/
│   │   ├── projects/
│   │   ├── boards/
│   │   ├── issues/
│   │   ├── sprints/
│   │   ├── comments/
│   │   ├── worklogs/
│   │   ├── roles/
│   │   ├── permissions/
│   │   └── audit-logs/
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── redis/
│   │   └── config/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── test/
├── docs/
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

The structure above is conceptual. Follow the existing repository structure and do not reorganize modules merely to match this example.

### Architecture Principles

- **Domain-driven design:** Organize business logic around domain boundaries.
- **Clean Architecture:** Keep business rules independent from infrastructure and delivery mechanisms.
- **Dependency inversion:** Application and domain layers should not depend directly on external infrastructure implementations.
- **Single responsibility:** Each module and class should have a clearly defined responsibility.
- **Explicit authorization:** Every protected operation must validate the user's permissions and resource ownership.
- **Workspace isolation:** All Workspace-owned resources must be scoped to the correct Workspace.

---

## 3. Domain Model

The primary resource hierarchy is:

```text
User
 └── Workspace
      ├── Workspace Members
      └── Project
           ├── Project Members
           ├── Board
           │    ├── Board Columns
           │    ├── Board Filters
           │    └── Sprint
           │         └── Sprint Issues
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

### Workspace Model

- A user can own at most one Personal Workspace.
- A user can belong to multiple Workspaces.
- Each Workspace has exactly one owner.
- Workspace membership roles include `OWNER`, `ADMIN`, and `MEMBER`.
- Projects belong to a Workspace.
- Project keys must be unique within their Workspace.

### Data Isolation

The Workspace is the primary tenant boundary for project-related resources.

All resource access must validate the complete ownership chain.

Examples:

- Issue → Project → Workspace
- Board → Project → Workspace
- Sprint → Board → Project → Workspace
- Comment → Issue → Project → Workspace
- Worklog → Issue → Project → Workspace

Never authorize access based only on a resource UUID supplied by the client.

---

## 4. Prerequisites

Install the following tools:

- Node.js (use the version specified by the repository configuration).
- pnpm/npm/yarn (use the package manager defined by the project lockfile).
- PostgreSQL.
- Redis.
- Git.

Verify your environment:

```bash
node --version
npm --version
```

If the project uses pnpm:

```bash
pnpm --version
```

---

## 5. Installation

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies using the package manager associated with the lockfile.

```bash
pnpm install
```

If the project uses npm instead:

```bash
npm install
```

Do not mix package managers or generate a second lockfile.

---

## 6. Environment Configuration

Create a local environment file based on the existing environment example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the required values according to the actual environment configuration.

Typical configuration categories include:

| Category    | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| Application | Environment, host, port                                        |
| PostgreSQL  | Host, port, database, username, password                       |
| Redis       | Host, port, password, database                                 |
| JWT         | Secret keys, access token expiration, refresh token expiration |
| CORS        | Allowed frontend origins                                       |
| Email       | SMTP or email provider configuration                           |

Never commit real secrets, production credentials, or private keys.

Do not assume variable names from this README. Check the configuration module and `.env.example` for the actual names.

---

## 7. Database Setup

Ensure PostgreSQL and Redis are running before starting the application.

Run database migrations using the scripts configured in `package.json`.

For example, inspect available scripts:

```bash
pnpm run
```

Use the existing migration commands to:

1. Inspect migration status.
2. Apply pending migrations.
3. Verify database schema.
4. Confirm the application can connect successfully.

**Important:**

- Never reset or truncate an existing database as part of normal development.
- Never run destructive migration commands against production.
- Review migrations before executing them.
- Use a dedicated test database for integration and E2E testing.

---

## 8. Running the Application

Start the backend using the existing development script.

```bash
pnpm run start:dev
```

Alternative commands depend on the scripts defined in `package.json`.

After startup, verify the application logs and database connections.

### Local Endpoints

| Resource    | URL                            |
| ----------- | ------------------------------ |
| Backend API | `http://localhost:3001/api/v1` |
| Swagger UI  | `http://localhost:3001/docs`   |

Swagger is the primary API discovery interface for frontend integration.

Use the actual Swagger/OpenAPI definitions to verify:

- HTTP methods and paths.
- Request DTOs.
- Response DTOs.
- Authentication requirements.
- Authorization requirements.
- Pagination and filtering.
- Error responses.

Do not invent API contracts based solely on frontend assumptions.

---

## 9. API Modules

The backend exposes APIs organized around the following business domains:

| Module         | Responsibility                                     |
| -------------- | -------------------------------------------------- |
| Authentication | Registration, login, refresh, logout, verification |
| Users          | User profile and account information               |
| Workspaces     | Workspace lifecycle and membership                 |
| Projects       | Project lifecycle and members                      |
| Boards         | Board configuration and columns                    |
| Issues         | Issue lifecycle and transitions                    |
| Sprints        | Sprint planning and execution                      |
| Comments       | Issue discussions                                  |
| Labels         | Issue categorization                               |
| Worklogs       | Time tracking                                      |
| Issue Links    | Relationships between issues                       |
| Roles          | Role management                                    |
| Permissions    | Permission management                              |
| Audit Logs     | Security and activity records                      |

For exact API details, use the live Swagger documentation and the corresponding controllers and DTOs.

---

## 10. Authentication and Authorization

Protected API endpoints should use the existing authentication and authorization mechanisms.

Key principles:

- Validate JWT authentication.
- Resolve the authenticated user from the trusted token context.
- Enforce resource-level authorization on the backend.
- Validate Workspace membership before accessing Workspace-owned resources.
- Validate Project-level permissions where applicable.
- Prevent IDOR and cross-Workspace access.
- Do not trust `userId`, `workspaceId`, `projectId`, or role information supplied by the client without authorization checks.

Frontend visibility restrictions are not a substitute for backend authorization.

---

## 11. Development Guidelines

Before implementing a feature:

1. Understand the existing domain model.
2. Review the applicable module and architecture.
3. Check existing migrations and entity relationships.
4. Verify API contracts and DTOs.
5. Implement business rules in the appropriate application/domain layer.
6. Add authorization and validation.
7. Add tests.
8. Update API and technical documentation.

### Coding Standards

- Use strict TypeScript.
- Avoid `any` unless explicitly justified.
- Prefer small, focused classes and functions.
- Keep controllers thin.
- Keep business logic out of controllers and ORM entities.
- Reuse existing guards, decorators, services, and infrastructure.
- Avoid duplicating authorization logic.
- Use database transactions for operations requiring atomicity.
- Handle errors consistently.
- Do not introduce breaking API changes without documenting them.

---

## 12. Testing and Quality Assurance

Run the available scripts from `package.json`.

Common commands:

```bash
pnpm run lint
pnpm run test
pnpm run test:e2e
pnpm run build
```

The exact scripts must be verified against the repository.

### Testing Priorities

- Unit tests for domain and application logic.
- Integration tests for repositories and database operations.
- API tests for controllers and authentication.
- Authorization tests for Workspace and Project boundaries.
- E2E tests for complete business workflows.

### Critical Security Scenarios

Verify that:

- A user cannot access another Workspace without membership.
- A user cannot access a Project by guessing its ID.
- A user cannot access an Issue belonging to an unauthorized Project.
- A Workspace member cannot perform owner-only operations.
- A user cannot modify another user's protected resources.

---

## 13. Documentation

Technical documentation should be maintained in the `docs/` directory.

Recommended documents:

- API integration audit.
- Domain model and relationships.
- Workspace isolation design.
- Database schema and migrations.
- Authentication and authorization design.
- E2E test report.
- Architecture decisions.

Keep documentation aligned with the actual implementation.

---

## 14. Contribution Workflow

Recommended workflow:

1. Pull the latest changes.
2. Create a feature branch.
3. Read the applicable `AGENTS.md` files.
4. Review existing implementation and API contracts.
5. Implement the feature.
6. Run relevant tests and quality checks.
7. Update documentation.
8. Review the changes.
9. Create a pull request.

### Definition of Done

A backend feature is considered complete when:

- Business requirements are implemented.
- Domain and database relationships are correct.
- API contracts are consistent.
- Authentication and authorization are enforced.
- Validation and error handling are implemented.
- Relevant tests pass.
- No unrelated regressions are introduced.
- Documentation is updated.

---

## 15. Related Documentation

See the repository root and `docs/` directory for:

- Product overview.
- Use cases.
- User flows.
- Domain model.
- API contracts.
- Requirements traceability.
- Architecture and engineering guidelines.

---

**HYBRA Backend — Reliable APIs, secure data boundaries, and consistent business workflows.**
