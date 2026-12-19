# HYBRA Backend E2E Test Report

**Status:** Authenticated API workflow and direct database relationship verification passed against isolated PostgreSQL database `jira_e2e_codex_20261219` on 2026-12-19, run `phase3g_codex_20261219`.

The expanded synthetic software organization fixture, created through public registration/OTP and business APIs, is documented separately in [JIRA_E2E_TEST_REPORT.md](JIRA_E2E_TEST_REPORT.md) and [JIRA_DATABASE_SEED_REPORT.md](JIRA_DATABASE_SEED_REPORT.md). Its recommended database is `jira_e2e_jira_2026_ready_20261219`.

## Repeatable commands

```powershell
$env:E2E_DATABASE_NAME = 'jira_e2e_<unique-label>'
npm run e2e:create-db
$env:DATABASE_NAME = $env:E2E_DATABASE_NAME
npm run migration:run
npm run seed
$env:E2E_RUN_ID = '<unique-run-label>'
$env:E2E_TEST_PASSWORD = '<one-off password of at least 12 characters>'
npm run e2e:seed
$env:APP_PORT = '3101'
npm run start
# In another shell with the same DATABASE_NAME and E2E variables:
npm run e2e:run
npm run e2e:verify-db
```

The API runner logs IDs and statuses only; it does not print credentials, tokens, or password hashes. The E2E seed command is restricted to a database whose name contains `test` or `e2e`.

After review, remove only a disposable E2E database:

```powershell
$env:E2E_CLEANUP_CONFIRM = 'DROP'
npm run e2e:cleanup-db
```

Cleanup checks the database prefix and refuses to drop if non-E2E users, Workspaces, or Projects exist.

## Executed flow

Two Workspaces and Projects were created through authenticated APIs. Both Projects used key `DEMO`; a duplicate key in the same Workspace was rejected. The run covers Workspace membership, Project membership/lead assignment, Issue configuration CRUD, Board/column/filter operations, Issue create/list/detail/update/assignment/transition, Labels, Comments, Worklogs, Issue Links, Sprint add/reorder/start/complete, Project archive/restore, and Workspace archive enforcement. Unauthorized User C and User D requests returned 403; cross-Project Issue-type and Label references returned 400; writes to an archived Project returned 409.

`npm run e2e:verify-db` directly checks owner memberships and the Workspace -> Project -> Board -> Issue/Sprint relationships, Issue label assignments, Comments, Worklogs, Issue Links, Sprint issue membership, and persisted Sprint lifecycle timestamps.

The final run persisted these primary resources:

| Resource | ID / value |
|---|---|
| Workspace A | `79994dfb-7482-46f7-b0c1-14385b93ab6b` |
| Workspace B | `9656dcb0-498a-4e96-92ec-113eec623635` |
| Project A (`DEMO`) | `b5c2cd0c-899d-4985-807f-fb04ad7c11b7` |
| Project B (`DEMO`) | `2b5cac92-a7ec-4ccd-acaa-27597313040b` |
| Board A | `f532a1a1-961b-4052-88c2-c0257b1b7316` |
| Issue A 1 (`DEMO-1`) | `bf65a8f9-2990-4df4-be49-d1f75e44a7b6` |
| Issue A 2 (`DEMO-2`) | `2e2a89a9-2d36-47cc-ab6b-7802df916ef0` |
| Sprint A (CLOSED) | `3e65cec4-5763-4126-82f7-3d9e18a74db9` |

All database integrity checks passed: owner memberships; Project, Board, columns, filter, Issues, Comments, Worklogs, Labels, Issue Links, and Sprint issue relationships; Sprint lifecycle timestamps; Workspace archive and Project restore states; Workspace-scoped Issue keys; and valid Project lead membership. The isolated database is intentionally retained for inspection. Use the guarded cleanup command above after review.

## Validation

- Unit tests: `npm test -- --runInBand` — 18 tests passed across 6 suites.
- TypeScript/build: `npm run build` — passed.
- Lint: `npm run lint` — passed with existing warnings and no errors.
- Script syntax: `node --check` passed for all `scripts/e2e/*.cjs` files.
- API E2E and database verification: passed for `phase3g_codex_20261219`; all direct DB integrity booleans were true.
- Swagger: `/docs` and `/docs-json` returned successfully; OpenAPI includes `GET /api/v1/boards/{boardId}/columns`, `GET /api/v1/issues/{issueId}/labels`, and integer Issue pagination query schema.
