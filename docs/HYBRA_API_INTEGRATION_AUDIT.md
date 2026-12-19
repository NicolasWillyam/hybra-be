# HYBRA API Integration Audit

**Inspection date:** 2026-12-19  
**Contract sources:** Backend controllers, DTOs, use cases, entities, repositories, and the existing audits in `backend/docs/` and `frontend/docs/`. The configured Swagger endpoint at `http://localhost:3001/docs-json` timed out, so the live OpenAPI contract could not be rechecked in this turn.

## Authenticated access and ownership

Backend routes use bearer authentication and authorization guards. Workspace list and detail are user-scoped by membership. Project listing is scoped to the authenticated user's memberships. Issue and board child operations resolve their Project and Workspace ownership on the server. Frontend checks only shape the experience and do not replace backend authorization.

Existing backend security documentation states that Project access requires both Workspace and Project membership, and child resources resolve Issue/Board/Sprint to Project to Workspace. `projects.workspace_id` remains nullable for legacy records with no reviewed ownership mapping; new API-created Projects require Workspace ownership.

## Verified source routes relevant to current frontend

| Operation | Endpoint | Contract observed in source | Frontend use |
|---|---|---|---|
| List projects | `GET /api/v1/projects?offset=&limit=&search=` | Authenticated; project repository returns paginated items and total; user-scoped membership listing | Existing Projects directory and updated Your work project cards |
| Current user | `GET /api/v1/users/me` | Authenticated user DTO with `id` | Existing auth repository; Your work uses authenticated user ID |
| List project issues | `GET /api/v1/projects/:projectId/issues?offset=&limit=&assigneeId=&sort=&direction=` | `ListIssuesDto` transforms integer pagination, supports assignee and sort filters; response is `{ items, total }`; issue entity exposes `issueKey`, `summary`, `statusCategory`, and `assigneeId` | Updated Your work assigned-issue tab |
| List project boards | `GET /api/v1/projects/:projectId/boards` | Authenticated; Project membership is checked | Project navigation and board integration work remains incomplete |
| List board columns | `GET /api/v1/boards/:boardId/columns` | Authenticated; board membership is checked; response DTO exists | No complete integration in current board route |

## Wider backend capabilities from source and existing audit

Backend controllers include Workspace and Project CRUD/member operations; Board and column/filter operations; Issue CRUD, transitions, comments, labels, links, and worklogs; Issue configuration; and Sprint planning/lifecycle operations. Existing `backend/docs/BACKEND_API_INTEGRATION_AUDIT.md` records additional prior Swagger and isolated E2E evidence, but generic response schemas and incomplete DTO coverage remain noted there.

## Frontend integration findings

- Shared `HttpClient` adds the bearer token and performs refresh through the existing auth interceptor.
- The Project repository calls the real `/projects` list and detail routes.
- Your work now uses `GET /projects` and paginated `GET /projects/:projectId/issues` calls through the shared client; no success is fabricated if a request fails.
- The Your work API limits each request to 100 items and follows `total`/offset for projects and assigned issues.
- The project board route still uses an in-memory repository and static statuses. The generic `HttpTaskRepository` calls `/tasks` routes absent from the verified Issue controller and has a local-storage sample fallback. These are integration blockers for board persistence and must be replaced before the Issue lifecycle is considered integrated.
- Activity history, recently viewed, and starred/saved-item endpoints were not found in inspected backend controllers; the Your work page now labels these capabilities unavailable instead of showing fabricated records.

## Verification limits

This audit establishes source contracts, not live API availability or database persistence. The local Swagger endpoint timed out, and backend services/database were not exercised during this turn. Existing backend test reports are prior evidence and are not represented as a fresh run.
