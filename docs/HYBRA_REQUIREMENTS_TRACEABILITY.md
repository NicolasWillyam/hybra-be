# HYBRA Requirements Traceability

**Updated:** 2026-12-19  
Statuses reflect this repository inspection and the Your work implementation slice. `VERIFIED` is reserved for behavior executed against a live API or persisted test database during this turn.

| ID | Business requirement | Use case / flow | Backend dependency and endpoint | Frontend route / component | Authorization | Status | Test scenario and evidence |
|---|---|---|---|---|---|---|---|
| AUTH-01 | Maintain authenticated access and current user context | Login; protected product access | `POST /auth/login`, `GET /users/me`, `POST /auth/refresh` | AuthProvider; shared HttpClient | Bearer session | IMPLEMENTED | Static inspection of `HttpAuthRepository` and token refresh interceptor; no live auth run |
| WS-01 | List and switch only accessible Workspaces | Workspace management | `GET /workspaces` | WorkspaceProvider, workspace routes | Backend membership scope | IMPLEMENTED BUT NOT FULLY VERIFIED | Backend source and workspace isolation report inspected; no live cross-workspace run |
| PROJ-01 | List accessible Projects from persisted API data | Project management | `GET /projects?offset=&limit=&search=` | `/projects`; `/works` | Backend Project and Workspace memberships | IMPLEMENTED | Existing repository uses shared HttpClient; current Your work page consumes it; no live response run |
| WORK-01 | Show authenticated user's open assigned issues across accessible Projects | Issue lifecycle / personal workload | `GET /users/me`; paginated `GET /projects/:id/issues?assigneeId=` | `/works`, assigned tab | Backend verifies Project/Workspace access | IMPLEMENTED BUT NOT FULLY VERIFIED | DTO/controller/entity inspected; page lint passes; live API unavailable; test page with >100 results, empty results, and a denied Project |
| WORK-02 | Show personal activity history | Collaboration / work history | No matching endpoint found in inspected controllers | `/works`, Worked on tab | Must be user-scoped | BLOCKED | Backend route inspection; add supported activity feed before implementing |
| WORK-03 | Show recently viewed items | Navigation | No matching endpoint found in inspected controllers | `/works`, Viewed tab | Must be user-scoped | NOT_SUPPORTED | Backend route inspection; product capability is clearly identified as unavailable in UI |
| WORK-04 | Persist starred/saved items | Navigation | No matching endpoint found in inspected controllers | `/works`, Starred tab | Must be user-scoped | NOT_SUPPORTED | Backend route inspection; removed local-only fake toggle |
| BOARD-01 | Load and mutate persisted Board Issues by real status | Kanban issue lifecycle | Issue routes, Board routes, Board columns, Issue status configuration | `/projects/:projectId/board` | Child-to-Project-to-Workspace checks | BLOCKED | Current route still uses in-memory repository; `HttpTaskRepository` targets absent generic `/tasks` endpoints |
| ISSUE-01 | Create, edit, transition, and persist Issue data | Issue lifecycle | `POST/PATCH /projects/:projectId/issues`, `PATCH /issues/:issueId`, `POST /issues/:issueId/transition` | Board/list and issue detail | Backend Project authorization | PARTIALLY IMPLEMENTED | Backend DTOs and use cases inspected; frontend board uses mock/in-memory paths and needs end-to-end integration |
| COLLAB-01 | Persist Issue comments, labels, links, and worklogs | Collaboration | Issue child-resource routes under `/issues/:issueId/*` | No complete integrated route identified | Parent chain resolved by backend | NOT_STARTED | Backend endpoints exist; frontend end-to-end behavior not verified |
| SPRINT-01 | Plan and execute Scrum sprints | Scrum workflow | Sprint routes under `/boards/:boardId/sprints` and `/sprints/:id/*` | No dedicated Sprint route identified | Sprint -> Board -> Project -> Workspace | NOT_STARTED | Backend routes exist in source; frontend journey incomplete |

## Evidence and limitations

- Your work route lint: `npx.cmd eslint 'src/app/(dashboard)/works/page.tsx'` passed on 2026-12-19. Dashboard home redirects to that API-backed route.
- Frontend TypeScript check `npx.cmd tsc --noEmit` still fails on existing errors in other routes/components, including unsupported `asChild` props, duplicate `Button.tsx`/`button.tsx` casing, unsupported button variants, and missing `Input` import. No errors were reported for the updated Your work route after the change.
- Full frontend lint reports 8 errors and 28 warnings elsewhere; the initial run also identified and then fixed this change's effect/memoization lint errors. Current Your work and dashboard redirect routes pass isolated ESLint.
- `http://localhost:3001/docs-json` timed out. No fresh API mutation, database persistence check, browser journey, or cross-workspace E2E was run.
