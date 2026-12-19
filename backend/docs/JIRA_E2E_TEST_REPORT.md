# HYBRA API End-to-End Test Report

## Environment

- **Date:** 2026-12-19.
- **API:** `http://localhost:3106/api/v1` (dedicated local process; existing service on port 3001 was left untouched).
- **Database:** PostgreSQL `jira_e2e_jira_2026_ready_20261219`, isolated development/test database.
- **Seed prefix:** `E2E_JIRA_2026`.
- **Source control:** Working tree contained pre-existing changes; no clean branch/commit baseline was available.
- **Credentials:** Stored locally in ignored `.local-e2e/jira_e2e_jira_2026_ready_20261219-jira-test-credentials.json`. No passwords or tokens are recorded in this report or committed fixtures.

## Reproduce the fixture

Create a new disposable database; do not point these commands at `jira-pro` or the existing Frontend database.

```powershell
$env:E2E_DATABASE_NAME = 'jira_e2e_<unique-label>'
npm run e2e:create-db
$env:DATABASE_NAME = $env:E2E_DATABASE_NAME
npm run migration:run
npm run seed

# In a dedicated server terminal:
$env:APP_ENV = 'development'
$env:APP_PORT = '3106'
$env:E2E_LOCAL_EMAIL_OUTBOX = (Join-Path (Get-Location) ".local-e2e\$($env:DATABASE_NAME)-mail-outbox.jsonl")
npm run start

# In a second terminal, set the same database name:
$env:DATABASE_NAME = 'jira_e2e_<unique-label>'
$env:E2E_API_URL = 'http://localhost:3106/api/v1'
npm run e2e:seed-jira
npm run e2e:verify-jira-security
npm run e2e:verify-jira
```

`npm run e2e:seed-jira -- --dry-run` validates the execution plan without writes. Re-running against a database with a manifest refuses to create duplicates; `npm run e2e:seed-jira -- --verify-only` runs read-only verification. The credentials file is generated under ignored `.local-e2e/`.

## Test summary

| Category | Total | Passed | Failed | Blocked | Not Implemented |
|---|---:|---:|---:|---:|---:|
| Authentication | 8 named checks | 8 | 0 | 0 | — |
| Workspace | 3 named checks | 3 | 0 | 0 | — |
| Project | 4 named checks | 4 | 0 | 0 | — |
| Board | 2 security checks plus creation/configuration flow | All passed | 0 | 0 | — |
| Issue | 3 named checks plus 22 API-created/read-back Issues | All passed | 0 | 0 | — |
| Collaboration | 6 scenario groups plus persisted records | All passed | 0 | 0 | — |
| Sprint | 4 lifecycle/isolation checks; 12 Issue memberships | All passed | 0 | 0 | — |
| Authorization | 17 named scenarios | 17 | 0 | 0 | — |
| Database | 16 entity counts + 7 integrity assertions | 23 | 0 | 0 | — |

Totals are named scenario groups or database assertions rather than counts of raw HTTP requests. Authorization scenarios overlap with module categories. The current scripts mark the unsupported profile edit, Epic hierarchy, and dedicated backlog workflows as known limitations instead of pretending they passed.

## Detailed API and security results

| Scenario | Endpoint(s) | Expected | Actual | Status |
|---|---|---:|---:|---|
| Six registrations, OTP verification, completion, and login | `/auth/register/request-otp`, `/auth/register/verify-otp`, `/auth/register/complete`, `/auth/login` | Success | Success | PASS |
| Refresh and logout revoke the session | `/auth/refresh`, `/auth/logout`, protected Workspace read | 200, 204, then 401 | 200, 204, 401 | PASS |
| Workspace creation creates OWNER membership; five members added | `/workspaces`, `/workspaces/:id/members` | 201 | 201 | PASS |
| Owner reads own Workspace | `GET /workspaces/:id` | 200 | 200 | PASS |
| Project creation and duplicate key in separate Workspaces | `POST /projects` | 201 each | 201 each | PASS |
| Duplicate Project key within one Workspace | `POST /projects` | 409 | 409 | PASS |
| Board, columns, order, and filters | `/projects/:id/boards`, `/boards/:id/columns`, `/boards/:id/filters` | Success | Success | PASS |
| Twenty Atlas Issues plus Mobile and Beta Issues | `/projects/:id/issues` | 201 | 201 | PASS |
| Issue configuration and same-Project Sub-task parent | Issue Types/Statuses/Priorities and Issue create | Success | Success | PASS |
| Comments, labels, worklogs, and links | Issue child routes | Success | Success | PASS |
| Two Sprint workflows through CLOSED | Sprint create/add/reorder/start/complete | Success | Success | PASS |
| Unauthenticated Project read | `GET /projects/:id` | 401 | 401 | PASS |
| Beta user reads Acme Project | `GET /projects/:id` | Denied | 403 | PASS |
| Beta user reads or updates Acme Issue | `GET/PATCH /issues/:id` | Denied | 403 / 403 | PASS |
| Beta user reads or updates Acme Board | `GET/PATCH /boards/:id` | Denied | 403 / 403 | PASS |
| Beta user reads Acme Sprint | `GET /sprints/:id` | Denied | 403 | PASS |
| Beta user lists or updates Acme Comment | Issue comments routes | Denied | 403 / 403 | PASS |
| Beta user updates Acme Worklog by known ID | `PATCH /worklogs/:id` | Denied | 403 | PASS |
| Beta user deletes Acme Issue Link by known ID | `DELETE /issues/:id/links/:linkId` | Denied | 403 | PASS |
| Beta user adds Beta Issue to Acme Sprint | `POST /sprints/:id/issues` | Denied | 403 | PASS |
| Workspace MEMBER attempts OWNER-only archive | `POST /workspaces/:id/archive` | Denied | 403 | PASS |
| Beta user reads Acme Workspace | `GET /workspaces/:id` | Denied | 403 | PASS |
| Acme owner attaches Beta Project Label to Acme Issue | Issue label assignment | Invalid reference | 400 | PASS |
| Project DEVELOPER attempts Project update | `PATCH /projects/:id` | Denied | 403 | PASS |
| Acme owner reads own Project | `GET /projects/:id` | 200 | 200 | PASS |

## Defects found and corrected

1. **Project administration blocked by global RBAC:** Newly registered `user` role could create a Project but could not reach member/update routes, even when Workspace and Project authorization would permit the owner. Added `projects.update` and `projects.manage_members` to the default role’s route-level grants. Project-level admin/member checks remain enforced in use cases. The same-workspace Project DEVELOPER denial was verified after the change.
2. **Registration OTP was never delivered:** The OTP request use case persisted the challenge but had its email-provider call commented out. Enabled delivery and added an opt-in local outbox usable only when `APP_ENV=development` and `E2E_LOCAL_EMAIL_OUTBOX` is set. OTP verification and registration completion were exercised through the public HTTP routes. Local codes are kept in a gitignored file, never returned by the API or printed to logs.
3. **Board creation pre-populates default columns:** The seed flow now reads the Board’s actual default columns, adds only missing status columns, then persists the desired order. This avoids duplicate status/position conflicts.
4. **Sprint detail response is nested:** `GET /sprints/:id` returns `{ sprint, issues }`; test tooling now reads this actual response shape.

## Database persistence

`npm run e2e:verify-jira` and `test/e2e/sql/verify-jira-seed.sql` were run against the isolated database. Counts were: 6 Users, 2 Workspaces, 6 Workspace memberships, 3 Projects, 8 Project memberships, 3 Boards, 13 Columns, 3 Filters, 22 Issues, 1 Sub-task parent link, 4 Comments, 9 Labels, 20 label assignments, 3 Issue Links, 4 Worklogs by 4 authors, 2 Sprints, and 12 Sprint-Issue memberships.

All verifier integrity counts were zero: Projects without Workspace, missing owner membership, cross-Project label assignments, cross-Project Issue Links, missing Project lead membership, invalid assignees/reporters, unfinished Sprint lifecycle, and duplicate Project keys within a Workspace. `ATLAS` exists in two Workspaces as expected.

## Remaining limitations

- Profile read/update routes exist in `UserController`, but this E2E run did not exercise profile edits. Do not interpret this report as profile-flow verification.
- Epic records exist, but Epic-to-Story hierarchy is not supported. The fixture uses one supported Sub-task parent relationship.
- Dedicated backlog listing/reordering APIs were not found; Sprint planning uses the implemented Sprint Issue endpoints.
- `projects.workspace_id` remains nullable for legacy records with no authoritative ownership mapping. The new API-created fixture has non-null ownership; older unassigned Projects remain a database-wide limitation.
- Some OpenAPI responses still use generic schemas; see `BACKEND_API_INTEGRATION_AUDIT.md`.

The complete database and partial isolated databases from earlier test-harness debugging were retained. Only `jira_e2e_jira_2026_ready_20261219` is the recommended Frontend fixture. No cleanup command was executed.
