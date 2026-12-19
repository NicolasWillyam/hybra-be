# Backend API Integration Audit

**Inspection date:** 2026-12-19. Source and live OpenAPI were checked at `http://localhost:3101/docs` and `/docs-json` against the isolated E2E database.

The realistic fixture was additionally seeded and verified against the isolated API at `http://localhost:3106/docs` and `/docs-json`. Registration OTP delivery is now enabled; the opt-in local outbox is development-only. The default global `user` role has route permissions for Project update/member-management operations, while ProjectAuthorizationService continues to enforce Project admin membership. The detailed execution and authorization outcomes are in `JIRA_E2E_TEST_REPORT.md`.

The Board API now exposes `GET /api/v1/boards/:boardId/columns`; the Issue API exposes `GET /api/v1/issues/:issueId/labels` for labels assigned to that Issue. Both resolve the parent and enforce Project/Workspace membership. Issue pagination query parameters are transformed and documented as integers.

## Workspace and Project contract

- Workspace routes are authenticated. Workspace membership gates reads; OWNER/ADMIN roles gate updates and membership management; only OWNER can archive.
- `POST /api/v1/projects` accepts required `workspaceId`, `name`, `projectTypeKey`, `style`, `templateKey`, `accessLevel`, and `defaultAssignee`; optional fields include key, description, leadId, url, and avatarUrl.
- Project list uses the authenticated user's Project and Workspace memberships. Project detail and mutations resolve ownership server-side; no client-provided Workspace ID is treated as proof of access.
- `ProjectResponse` returns actual `workspaceId` from the persisted Project entity.
- Project creation and creator membership are transactional. Workspace-scoped duplicate keys return conflict. Project leads must also be Project and Workspace members.
- Existing unassigned Projects remain inaccessible until reviewed mappings are supplied. This blocks legacy data migration completion, not new Workspace-scoped Project creation.

## HYBRA API routes

The current OpenAPI document includes the expected Issue, Issue Configuration, Comment, Label, Board/column/filter, Worklog, Issue Link, and Sprint routes under `/api/v1`. Issue list supports `offset`, `limit`, `search`, `statusId`, `assigneeId`, `reporterId`, `filterId`, `sort`, and `direction`. Numeric query values are transformed and validated. Issue creation DTO fields and enums are listed by Swagger; Issue, comments, labels, configuration records, worklogs, and some Sprint responses remain generic or incomplete in OpenAPI.

## Authorization audit

Child resource use cases use the shared Project authorization service. That service checks Workspace existence/status/membership before Project membership and role. Project writes are blocked while the Project is archived; reads by authorized Project members remain possible; restore explicitly allows an archived Project. Labels, Issue configuration, Sprints, comments, worklogs, links, and Board operations use the resolved Project of their parent resource.

## Known contract/data limitations

- `projects.workspace_id` is nullable while legacy Projects without trustworthy Workspace ownership remain. It must not be made NOT NULL until reviewed backfill is complete.
- Several response schemas are generic/empty in Swagger even though runtime serializers return records. Publish concrete response DTOs before generating an API client.
- The Project response interface declares fields that the current mapper does not populate; the actual response contains id, workspaceId, key, name, description, type/style/template/access fields, status, leadId, URL/avatar, and timestamps.
- The Issue list OpenAPI contract describes numeric pagination fields; runtime accepts omitted values (defaults) and string query values (transformed to integers).
- Issue Links are intentionally same-Project by schema, not cross-Project. Worklogs have no standalone GET-by-ID endpoint; access is through the parent Issue list.
- No API response is treated as persistence proof; the E2E verifier checks joins and lifecycle timestamps directly in PostgreSQL.
