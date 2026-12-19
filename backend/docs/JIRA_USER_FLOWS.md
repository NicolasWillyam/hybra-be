# HYBRA User Flows

This guide follows implemented backend APIs. User display-name/profile editing, Epic-to-child linking, and backlog-specific endpoints are not currently exposed; the flows below do not simulate those capabilities.

## Account registration and Workspace setup

```mermaid
flowchart TD
    A[Request registration OTP] --> B[Verify OTP]
    B --> C[Complete registration]
    C --> D[Login]
    D --> E[Create Workspace]
    E --> F[Owner membership created]
    F --> G[Add Workspace members]
    B -->|Invalid or expired| X[Retry or request another code]
    D -->|Invalid credentials| Y[Show authentication error]
```

With local E2E mode enabled, registration OTP and password-reset messages are written to the private ignored local outbox. Normal operation uses the configured email provider. Reset-token values must not be written to application logs.

## Workspace members and Project creation

```mermaid
flowchart TD
    A[Workspace owner/admin] --> B[Add registered Workspace members]
    B --> C[Create Project in selected Workspace]
    C --> D[Persist workspaceId]
    D --> E[Add Project members]
    E --> F[Set Project lead to an existing Project member]
    B -->|Nonmember target| X[Reject membership change]
    C -->|Workspace member role is MEMBER| Y[Reject Project creation]
```

Workspace membership permits Workspace-level use; it does not automatically grant unrestricted Project access. Project membership and role checks remain in force.

## Project configuration and Boards

1. Read or create Issue Types, Statuses, and Priorities for a Project.
2. Create a Scrum or Kanban Board under the Project.
3. Add columns linked to statuses from that Project.
4. Reorder columns and verify the returned order.
5. Add a filter query to the Board and read it back.

Invalid or foreign-Project configuration references are rejected by the API/database constraints.

## Create, assign, and execute an Issue

```mermaid
flowchart TD
    A[Select Project configuration] --> B[Create Issue]
    B --> C[Assign Project member]
    C --> D[Add Project Label]
    D --> E[Comment and log work]
    E --> F[Link related same-Project Issue]
    F --> G[Plan into Sprint]
    G --> H[Reorder and start Sprint]
    H --> I[Transition Issues]
    I --> J[Complete Sprint]
    B -->|Foreign config or user| X[Reject invalid reference]
    G -->|Issue belongs to another Project| Y[Reject Sprint assignment]
```

Issue creation returns a project-scoped issue key. The reporter defaults to the authenticated actor; assignments, labels, comments, worklogs, and links are separately persisted against API-returned IDs.

## Backlog to Sprint planning

The supported planning flow is create Sprint → add Project Issues → reorder Sprint Issues → start → transition work → complete. Dedicated backlog list/reorder APIs were not found in the inspected route inventory, so this backend flow does not claim a dedicated backlog experience. Sprint completion preserves the Sprint and its membership/lifecycle history.

## Developer execution and QA

- A developer reads an assigned Issue, transitions it, comments with progress, and records work through the parent Issue routes.
- QA creates or updates an Issue, assigns a Project member, records findings in a Comment, and transitions it through the configured status category.
- Product management can create/assign Issues and use comments to clarify requirements. Profile display names are not currently API-managed.

## Workspace switching

Call `GET /workspaces` for Workspaces available to the authenticated user, then request Projects scoped by accessible Workspace/Project membership. A client-selected Workspace ID is not authority by itself; the backend verifies membership for each request.

## Unauthorized cross-Workspace request

```mermaid
sequenceDiagram
    participant U as User in Workspace B
    participant API as Backend API
    participant DB as PostgreSQL
    U->>API: GET Issue ID belonging to Workspace A
    API->>DB: Resolve Issue → Project → Workspace
    API->>DB: Check Workspace and Project membership
    API-->>U: 403/404 according to route concealment policy
```

Do not treat hidden UI controls as authorization. The API must reject direct calls and guessed child IDs.
