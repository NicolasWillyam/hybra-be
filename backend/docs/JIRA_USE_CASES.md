# HYBRA Backend Use Cases

This catalog describes the HTTP behavior verified in the current NestJS backend. “Implemented” means the underlying API exists; “API verified” means exercised by the retained E2E fixture where stated. It does not imply an untested feature is complete.

## UC-01 — User Registration and Authentication

- **Goal / actor:** Create and authenticate a synthetic or real account; primary actor is a visitor.
- **Preconditions / trigger:** A unique email is available; the visitor submits registration.
- **Main flow:** `POST /auth/register/request-otp` → receive OTP through configured mail provider → `POST /auth/register/verify-otp` → `POST /auth/register/complete` → `POST /auth/login` → `GET /auth/me`.
- **Alternative / exception:** Invalid or expired OTP and credentials are rejected; refresh rotates a session token; logout revokes the authenticated session.
- **Rules / permissions:** Registration routes are public; protected routes require a valid bearer session.
- **Postcondition / status:** Active verified account and session. API verified with the local development email outbox. Password recovery and resend routes exist but are not part of the seed flow.

## UC-02 — User Profile Management

- **Goal / actor:** Read the authenticated identity for display and attribution.
- **Preconditions / trigger:** User is authenticated.
- **Main flow:** `GET /auth/me` or `GET /users/me`; read/update profile with `GET/PATCH /users/:id/profile`.
- **Alternative / exception:** Missing/expired session returns 401.
- **Rules / permissions:** Identity comes from the token/session. User profile authorization permits a user to access their own profile; privileged user permissions govern access to other profiles.
- **Postcondition / status:** Current identity and profile DTOs are available. The profile routes are implemented in `UserController`; frontend profile behavior has not been verified end to end.

## UC-03 — Create and Manage Workspace

- **Goal / actor:** Create an isolated team space; primary actor is an owner.
- **Preconditions / trigger:** Authenticated owner creates a Workspace.
- **Main flow:** `POST /workspaces` → `GET /workspaces/:id` → `GET /workspaces` → `PATCH /workspaces/:id`.
- **Alternative / exception:** Nonmember reads are denied; archived Workspace child access is blocked.
- **Rules / permissions:** Owner membership is created as OWNER; OWNER/ADMIN can update; OWNER alone can archive.
- **Postcondition / status:** Workspace with owner membership. API and DB verified.

## UC-04 — Manage Workspace Members

- **Goal / actor:** Add and change Workspace membership; actor is OWNER or ADMIN.
- **Preconditions / trigger:** Target is a registered user and actor is an authorized Workspace admin.
- **Main flow:** `POST /workspaces/:id/members`, `GET /workspaces/:id/members`, `PATCH /workspaces/:id/members/:userId`, `DELETE /workspaces/:id/members/:userId`.
- **Alternative / exception:** MEMBER cannot manage membership; owner cannot be removed while owner.
- **Rules / permissions:** Workspace membership is separate from Project membership.
- **Postcondition / status:** Membership change persisted. Add/list exercised in the current realistic seed; edit/remove routes are implemented but not exercised there.

## UC-05 — Create and Manage Project

- **Goal / actor:** Create a project inside a Workspace; actor is Workspace OWNER/ADMIN.
- **Preconditions / trigger:** Workspace is active and caller is OWNER/ADMIN.
- **Main flow:** `POST /projects` → `GET /projects/:id` → `GET /projects` → `PATCH /projects/:id` → archive/restore routes.
- **Alternative / exception:** Duplicate key in one Workspace returns conflict; key reuse in a different Workspace is permitted.
- **Rules / permissions:** `workspaceId` persists; lead must be a project member.
- **Postcondition / status:** Project is attached to one Workspace. API and database verified.

## UC-06 — Manage Project Members

- **Goal / actor:** Grant a Workspace member access to a Project; actor is Project admin.
- **Preconditions / trigger:** Target is already a Workspace member.
- **Main flow:** Add/update/remove Project member routes under `/projects/:id/members`.
- **Alternative / exception:** Cross-Workspace target or unauthorized actor is rejected.
- **Rules / permissions:** Project roles ADMIN, DEVELOPER, VIEWER remain distinct from Workspace roles.
- **Postcondition / status:** Project membership controls additional permissions. Atlas membership exercised through APIs.

## UC-07 — Configure Project Issue Types and Workflows

- **Goal / actor:** Provide valid types, statuses, and priorities for Issues; actor is Project admin.
- **Preconditions / trigger:** Project exists.
- **Main flow:** Read defaults; CRUD `/projects/:id/issue-types`, `/issue-statuses`, `/issue-priorities`.
- **Alternative / exception:** Cross-Project configuration references are rejected; referenced configuration deletion is constrained.
- **Rules / permissions:** Configuration belongs to exactly one Project. Status categories are TO_DO, IN_PROGRESS, DONE.
- **Postcondition / status:** Issue config is available for creation and transitions. Defaults and custom Atlas configuration were API verified.

## UC-08 — Create and Manage Board

- **Goal / actor:** Create a Scrum or Kanban view of a Project; actor is Project admin.
- **Preconditions / trigger:** Project exists and caller can manage it.
- **Main flow:** Create/list under `/projects/:projectId/boards`; get/update/delete under `/boards/:boardId`.
- **Alternative / exception:** Cross-Workspace Board access is denied.
- **Rules / permissions:** Board belongs to one Project; Board deletion is constrained by Sprint references.
- **Postcondition / status:** Board persists in the owning Project. Scrum and Kanban Boards were API and DB verified.

## UC-09 — Manage Board Columns and Filters

- **Goal / actor:** Configure workflow lanes and issue filters; actor is Board Project admin.
- **Preconditions / trigger:** Board and Project statuses exist.
- **Main flow:** Create/list/reorder/update/delete columns; create/list/update/delete filters.
- **Alternative / exception:** Status and Board IDs must belong to the correct Project.
- **Rules / permissions:** Column order persists; filters are Board-owned JSON queries.
- **Postcondition / status:** Board configuration can be read and ordered. Columns, reorder, and filters were API verified.

## UC-10 — Create and Manage Issues

- **Goal / actor:** Track a deliverable or defect; actor is Project member with edit access.
- **Preconditions / trigger:** Project and Issue configuration exist.
- **Main flow:** Create Issue → get/list/search/filter/paginate → update or delete.
- **Alternative / exception:** Invalid configuration, parent, assignee, or cross-Project references are rejected.
- **Rules / permissions:** Key is allocated within Project; assignee/reporter must be valid project participants.
- **Postcondition / status:** Issue remains attached to Project. 20 Atlas plus Mobile and Beta Issues were created through API.

## UC-11 — Assign Issues

- **Goal / actor:** Assign accountable team members; actor is Project member with edit permission.
- **Preconditions / trigger:** Issue and user are in the same authorized Project.
- **Main flow:** Create with `assigneeId` or `PATCH /issues/:issueId`.
- **Alternative / exception:** Unauthorized or foreign user IDs are denied.
- **Rules / permissions:** Reporter is derived from authenticated user when omitted.
- **Postcondition / status:** Assignment persists. Assignees and reporters were included in the realistic Atlas fixture.

## UC-12 — Transition Issue Status

- **Goal / actor:** Move work through configured categories; actor is Project editor.
- **Preconditions / trigger:** Issue and target status belong to the same Project.
- **Main flow:** `POST /issues/:issueId/transition` with `statusId`.
- **Alternative / exception:** Invalid workflow category change is rejected.
- **Rules / permissions:** TO_DO → IN_PROGRESS; IN_PROGRESS can move to TO_DO or DONE; DONE can return to IN_PROGRESS.
- **Postcondition / status:** Status persists. Sprint workflow exercised transitions to Done.

## UC-13 — Collaborate Through Comments

- **Goal / actor:** Discuss implementation and QA on an Issue.
- **Preconditions / trigger:** User can access the parent Issue.
- **Main flow:** List/create/update/delete `/issues/:issueId/comments`.
- **Alternative / exception:** Comment IDs are validated against the route Issue; author/admin rules apply.
- **Rules / permissions:** Author comes from authentication.
- **Postcondition / status:** Comment linked to Issue and author. Multi-user comments were API/DB verified.

## UC-14 — Manage Labels

- **Goal / actor:** Classify Project Issues; actor is Project admin/editor.
- **Preconditions / trigger:** Project and Issue exist.
- **Main flow:** Project label CRUD; attach/detach through `/issues/:issueId/labels/:labelId`; list Issue labels.
- **Alternative / exception:** Cross-Project Label assignment is rejected.
- **Rules / permissions:** Label names are unique within Project.
- **Postcondition / status:** Assignment persists. Eight Atlas labels were created and attached through APIs.

## UC-15 — Link Related Issues

- **Goal / actor:** Record blocking, duplicate, or related work.
- **Preconditions / trigger:** Both Issues exist in same Project.
- **Main flow:** Create/list/delete Issue Links.
- **Alternative / exception:** Self-links and cross-Project links are rejected.
- **Rules / permissions:** Relationship endpoints normalize inverse link types.
- **Postcondition / status:** Link preserves both Issues. Three relationships were API and DB verified.

## UC-16 — Track Worklogs

- **Goal / actor:** Record effort against work; actor is Project member.
- **Preconditions / trigger:** User can edit the Issue.
- **Main flow:** Create/list/update/delete Worklogs under Issue.
- **Alternative / exception:** Only author or Project admin may update/delete; positive duration required.
- **Rules / permissions:** Author is authenticated user; time is stored in seconds with start timestamp.
- **Postcondition / status:** Worklog links to Issue and author. Four users/records were exercised and verified.

## UC-17 — Manage Sprint

- **Goal / actor:** Plan timeboxed delivery; actor is Board Project admin.
- **Preconditions / trigger:** Scrum Board exists.
- **Main flow:** Create/list/get/update/delete Sprint; add/remove/reorder Issues.
- **Alternative / exception:** Issue must belong to Board Project; lifecycle constraints reject invalid transitions.
- **Rules / permissions:** At most one active Sprint per Board; unique position per Sprint.
- **Postcondition / status:** Sprint and issue membership persist. Two Sprints and lifecycle were API/DB verified.

## UC-18 — Execute Sprint Workflow

- **Goal / actor:** Start, execute, and complete a planned Sprint; actor is Project admin.
- **Preconditions / trigger:** Future Sprint contains valid Project Issues.
- **Main flow:** Plan and reorder → start → transition work → complete → inspect final Sprint and Issues.
- **Alternative / exception:** Invalid lifecycle state or a second active Sprint is rejected.
- **Rules / permissions:** Completion retains Sprint and assignment history.
- **Postcondition / status:** Closed Sprint has lifecycle timestamps; current flow/API execution verified.

## UC-19 — Search and Filter Issues

- **Goal / actor:** Find relevant Issues; actor is Project member.
- **Preconditions / trigger:** Project contains Issues.
- **Main flow:** `GET /projects/:projectId/issues` with pagination, search, status, assignee, reporter, filter, sort, direction.
- **Alternative / exception:** Invalid pagination/sort fields return validation errors.
- **Rules / permissions:** Query is Project scoped and pagination stable by supported sort.
- **Postcondition / status:** Matching page returned. Pagination/sort were API exercised; all filter combinations are not exhaustively tested.

## UC-20 — Enforce Workspace and Project Authorization

- **Goal / actor:** Prevent cross-tenant resource access; actor is every authenticated user.
- **Preconditions / trigger:** Every read/write resolves resource parent chain.
- **Main flow:** Resolve Workspace membership, then Project permissions, then operation permission.
- **Alternative / exception:** Unauthenticated=401; unauthorized=403 or concealed 404 according to route; archived Workspace=409 for child access.
- **Rules / permissions:** Workspace and Project roles are independent. Child IDs alone are not authority.
- **Postcondition / status:** Unauthorized cross-Workspace requests denied. E2E checks covered Workspace, Project, Issue, Board, Sprint, comment, label, worklog, and Issue Link cases.
