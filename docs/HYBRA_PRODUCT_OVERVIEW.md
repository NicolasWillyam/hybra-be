# HYBRA Product Overview

**Updated:** 2026-12-20

## Product

HYBRA is a project management and collaboration platform for teams that need shared Workspaces, Projects, Issues, visual Boards, and Agile delivery workflows. The product has separate Next.js frontend and NestJS backend applications. PostgreSQL stores business data; Redis supports backend services.

## Product principles

- Workspaces define the primary collaboration and access boundary.
- Projects, Boards, Issues, and their child records belong to verified parent resources.
- The backend owns business rules and authorization; frontend visibility is not an access control.
- Production screens use the shared API client and persisted API data.
- Unsupported operations are described as unavailable instead of being simulated.
- User-facing product identity and terminology use HYBRA.

## Core domain

```text
User → Workspace → Project → Board → Columns / Filters / Sprint
                            └→ Issues → Comments / Labels / Worklogs / Links
```

This is a summary; see [HYBRA Domain Model](HYBRA_DOMAIN_MODEL.md) for ownership, constraints, and legacy data caveats.

## Capabilities and current state

| Area | Backend capability | Frontend / verification state |
|---|---|---|
| Accounts | Registration OTP, login, refresh/logout, email verification, password recovery, sessions | Password recovery passed an isolated API/outbox journey with session revocation and new-password login. External email delivery and browser auth flows remain unverified. |
| Workspaces | Create/list/read/update/archive, membership operations, member authorization | Workspace navigation exists; Phase 5 verified API ownership and non-member denial. Browser switching is not verified. |
| Projects | Create/list/read/update, members, archive/restore, Workspace ownership | Project route and Board integration exist; browser authorization and context switching remain unverified. |
| Boards | Scrum/Kanban Boards, columns, ordering, filters | Project Board loads and supports a limited creation/Issue workflow. Full Board UX is not verified. |
| Issues | Project-scoped configuration, create/read/update/delete, assignment, transition, query filters | Board supports Issue create and status transition; issue editing and other interactions remain incomplete. |
| Collaboration | Comments, labels, worklogs, Issue Links | API and persistence were exercised in Phase 5; complete frontend collaboration surfaces are not implemented. |
| Sprints | Create/update/list, membership/order, start/complete | API and persistence were exercised in Phase 5; no complete Sprint UI is available. |
| Personal activity | No matching activity/history endpoint found in inspected controllers | Activity, recently viewed, and saved-item features are unavailable in the current frontend. |

Statuses and evidence are maintained in [Requirements Traceability](HYBRA_REQUIREMENTS_TRACEABILITY.md), [API Integration Audit](HYBRA_API_INTEGRATION_AUDIT.md), and [Implementation Report](HYBRA_IMPLEMENTATION_REPORT.md).

## Known product constraints

- Existing Projects with no authoritative Workspace mapping retain nullable `workspace_id`; they must not be assigned to a Workspace by guess. New API-created Projects require a Workspace.
- A Workspace member is not automatically a Project member. Both membership and role checks apply.
- Dedicated backlog listing/reordering, Epic hierarchy, and personal activity endpoints are not established by the inspected backend implementation.
- Backend API coverage is ahead of integrated frontend screens in collaboration, sprint planning, Issue editing, and profile/session flows.

## Local application endpoints

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001/api/v1`
- Swagger: `http://localhost:3001/docs#/`

Ports may be overridden for isolated local tests. See the root [README](../README.md) for setup and application-specific guides.
