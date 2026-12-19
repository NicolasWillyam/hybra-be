# HYBRA Repository Audit

**Inspection date:** 2026-12-19  
**Scope:** Repository, project guidance, existing product and integration documents, application structure, package scripts, working tree, and local Swagger availability.

## Repository state

- Root contains independent `backend/` NestJS and `frontend/` Next.js applications, each with its own package manifest and lockfile.
- The root `AGENTS.md` is present as an untracked user-provided file. No tracked source changes were present at inspection.
- `frontend/AGENTS.md` contains Next.js 16 guidance requiring installed documentation to be read before edits. The App Router and `page` convention guides in `frontend/node_modules/next/dist/docs/` were read before changing the Your work route.
- `backend/AGENTS.md` does not exist.
- Root `docs/` did not exist. The required product overview, use cases, user flows, domain model, API contract, and traceability documents were therefore unavailable at root.
- Backend has implementation and integration reports under `backend/docs/`, including `BACKEND_API_INTEGRATION_AUDIT.md`, `BACKEND_WORKSPACE_ISOLATION.md`, `BACKEND_E2E_TEST_REPORT.md`, and domain/flow reports. Some legacy filenames retain historical technical terminology.
- Frontend has `frontend/docs/FRONTEND_API_INTEGRATION_AUDIT.md`. It documents a layered architecture and a broad API inventory, but the current UI still contains in-memory sample flows.

## Applications and validation entry points

| Application | Stack | Available scripts |
|---|---|---|
| Backend | NestJS 12, TypeScript, TypeORM, PostgreSQL, Redis | `build`, `lint`, `test`, `test:e2e`, migration scripts; E2E scripts create isolated databases with guarded cleanup |
| Frontend | Next.js 16.5.1, React 19, TypeScript, Tailwind 4 | `build`, `lint`; no frontend test script is declared |

## Contract and environment discovery

- The configured API client defaults to `http://localhost:3001/api/v1`.
- A request to `http://localhost:3001/docs-json` timed out during this inspection; the Swagger server was not available at that address. No live OpenAPI document was verified in this turn.
- Backend controller, DTO, use-case, entity, and repository sources were inspected for the integrated routes described in the API audit. Existing backend reports document prior isolated API/E2E runs on ports 3101 and 3106; those runs were not repeated here.
- Database configuration and credentials were not used. No test records were created and no database was modified.

## Implemented slice

The dashboard home and Your work screen previously rendered fixed project and issue examples from `InMemoryYourWorkRepository`, exposed an empty-state preview toggle, and allowed local-only favorites. Dashboard home now redirects to `/works`. That route loads the authenticated user's workspace-scoped projects and assigned issues from the existing API client, paginates both collections, and reports loading, empty, access, and network states. Personal activity, recently viewed, and saved-item tabs explicitly report that corresponding backend capabilities are unavailable. The unused fake overview repository, types, and use cases were removed.

## Known repository gaps

- Root product requirements and traceability were missing; this audit, API integration audit, and initial traceability matrix are now recorded in `docs/`.
- Several legacy frontend repositories still target generic `/tasks` routes and allow local-storage fallback. They are outside the Your work screen change and require a separate integration pass against the actual Issue contract.
- The Project Board route now uses Board, status, column, and Issue APIs for loading and the supported creation/transition flows. Editing, assignment, collaboration, sprint planning, multiple-board selection, and drag ordering still need integration. The generic Task repository remains stale and must not be used for new Issue flows.
- The live Swagger service was unavailable at the configured port during this inspection.
- The previously reported frontend TypeScript and ESLint errors were resolved in the Frontend Quality Follow-up in `HYBRA_IMPLEMENTATION_REPORT.md`. Current type-check and lint commands pass; lint reports six remaining warnings.

## Phase 7 documentation update (2026-12-20)

The root Product Overview, Use Cases, User Flows, Domain Model, and API Contracts were created from the inspected backend/frontend documentation, controller/DTO sources, and Phase 5 execution evidence. The root README now links those documents. Product-facing README and audit headings use HYBRA identity; technical fixture names and legacy document filenames remain unchanged for compatibility. Password reset delivery is recorded as incomplete, and profile routes are recorded from the current user controller source rather than the older E2E report's stale limitation.
