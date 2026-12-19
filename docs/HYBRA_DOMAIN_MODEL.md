# HYBRA Domain Model

**Updated:** 2026-12-20  
The relationships below follow the current NestJS entities, migrations, authorization rules, and E2E database checks.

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
    SPRINT ||--o{ SPRINT_ISSUE : contains
    ISSUE ||--o{ SPRINT_ISSUE : planned
    ISSUE ||--o{ ISSUE_LINK : relates
```

## Entity responsibilities

| Entity | Responsibility and ownership |
|---|---|
| User | Authenticated identity, account status, roles, and session/device data. |
| Workspace | Collaboration boundary with an owner and ACTIVE/ARCHIVED state. Membership roles are OWNER, ADMIN, and MEMBER. |
| Project | Belongs to a Workspace; Project membership and roles are separate from Workspace roles. Project key uniqueness is scoped to Workspace. |
| Board | Belongs to a Project; owns columns, filters, and Sprints. |
| Board column | Maps a Board lane to a status owned by that Board's Project and has a persisted order. |
| Issue | Belongs to a Project and uses that Project's Issue type, status, priority, and labels. Optional parent Issues must be in the same Project. |
| Sprint | References a Board and Project pair; Issue membership is Project-qualified and ordered. |
| Comment / Worklog | Belongs to an Issue; author is derived from the authenticated user. Worklog duration is positive seconds. |
| Issue Link | Relates Issues in the same Project; self-links and cross-Project links are rejected. |

## Authorization chain

For a child record, resolve the parent chain to Project and Workspace, verify Workspace membership and state, then enforce Project membership/role and operation permission. Knowing a UUID does not grant access. Expected unauthorized responses are route-policy dependent (403 or concealed 404); Phase 5 directly observed 403 for the tested resources.

## Persistence constraints and legacy data

- Workspace creation and owner membership are persisted together.
- New Projects require `workspace_id`; the database column remains nullable for legacy Projects without authoritative mappings.
- Do not assign legacy Projects to Workspaces by inference. A reviewed mapping is needed before strict non-null ownership can be enforced for all existing rows.
- Board/Sprint and Issue/configuration references use Project-aware constraints where applicable.
- Sprint active-state uniqueness, Issue membership, and ordering are persisted in PostgreSQL.
- E2E verified Workspace → Project → Board → Issue/Sprint and collaboration relationships in an isolated database.

The backend-specific [domain model](../backend/docs/JIRA_DOMAIN_MODEL.md) records additional implementation details.
