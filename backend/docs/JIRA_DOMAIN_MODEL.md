# HYBRA Backend Domain Model

This describes the current NestJS/PostgreSQL implementation and the API-backed fixture. It distinguishes persisted relationships from concepts that are not implemented.

## Ownership graph

```mermaid
erDiagram
    USER ||--o{ WORKSPACE_MEMBER : joins
    USER ||--o{ WORKSPACE : owns
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    WORKSPACE ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_MEMBER : grants
    USER ||--o{ PROJECT_MEMBER : joins
    PROJECT ||--o{ BOARD : contains
    BOARD ||--o{ BOARD_COLUMN : configures
    BOARD ||--o{ BOARD_FILTER : filters
    BOARD ||--o{ SPRINT : plans
    PROJECT ||--o{ ISSUE : tracks
    ISSUE ||--o{ ISSUE_COMMENT : discusses
    ISSUE ||--o{ ISSUE_WORKLOG : records
    PROJECT ||--o{ ISSUE_LABEL : defines
    ISSUE ||--o{ ISSUE_LABEL_ASSIGNMENT : tagged
    ISSUE_LABEL ||--o{ ISSUE_LABEL_ASSIGNMENT : used
    ISSUE ||--o{ SPRINT_ISSUE : planned
    SPRINT ||--o{ SPRINT_ISSUE : contains
    ISSUE ||--o{ ISSUE_LINK : relates
```

## Entity relationships

- **User:** Authentication identity, verified/active status, optional username, roles, profile, sessions, and devices. Registration completion assigns the default global role. Profile reads and updates are exposed through authenticated user routes and are authorized against the target user.
- **Workspace:** One `owner_id`, name, slug, and ACTIVE/ARCHIVED status. `workspace_members` stores the owner's OWNER membership plus ADMIN/MEMBER entries; membership uniqueness is `(workspace_id,user_id)`.
- **Project:** `workspace_id` resolves tenant ownership. Project keys are unique within Workspace. Project roles (ADMIN, DEVELOPER, VIEWER) are separate from Workspace roles. The Project lead must be a Project member.
- **Board:** Has a `project_id`; columns and JSON filters are Board-owned. Columns point to statuses in the Board's Project.
- **Issue:** Has one Project, type/status/priority from that Project, optional assignee/reporter, and optional same-Project parent for a Sub-task. Epic hierarchy is **not implemented**; an Epic record is not silently used as an Epic-link substitute.
- **Issue configuration:** Types, statuses, priorities, and labels are Project-owned. Labels link through a Project-qualified assignment table.
- **Sprint:** Has both Project and Board IDs; the database enforces that the Board belongs to that Project. Sprint Issues use composite Project-qualified references and unique positions.
- **Comment / Worklog:** Each is attached to an Issue. Author identity is derived from the authenticated caller. Worklog duration is positive seconds.
- **Issue Link:** Both endpoints must belong to the same Project. Link creation rejects self-links and normalizes inverse link types.

## Authorization boundaries

For child-resource access, the backend resolves child → Issue/Board/Sprint → Project → Workspace, checks Workspace existence/status/membership, then enforces Project membership/role and the operation's permission. Workspace membership does not imply unrestricted Project access. Archived Workspaces block child access; archived Projects allow authorized reads but block writes, with an explicit restore path.

Authentication uses a bearer access token tied to a session. Expected response behavior is 401 unauthenticated, 403 unauthorized, 404 where route policy conceals a resource, 409 conflicting state, and 400 for invalid business references.

## Database integrity

- Workspace owner and owner-member creation are transactional.
- `projects.workspace_id` foreign key is nullable for safe legacy migration; new API-created Projects always have a Workspace.
- Project key index is scoped to `(workspace_id,key)`.
- Board/Sprint and configuration/reference constraints use Project-qualified composite foreign keys where applicable.
- Sprint active-state uniqueness and ordered membership constraints are enforced by PostgreSQL.
- Issue labels, links, comments, and worklogs use indexed parent references.

## Legacy ownership constraint

Existing Projects without authoritative Workspace mappings must not be assigned arbitrarily. Until an operator-reviewed mapping migration has assigned every legacy Project and a later migration makes `workspace_id` NOT NULL, the database-wide domain does not yet guarantee strict non-null ownership for old records. The E2E fixture uses only new fully owned Projects.
