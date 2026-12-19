# HYBRA Use Cases

**Updated:** 2026-12-20  
**Scope:** Business operations supported by the inspected backend; frontend completion is tracked separately.

| ID | Use case | Actor and outcome | Main API operations | Current status |
|---|---|---|---|---|
| UC-01 | Register and authenticate | Visitor creates a verified account and starts a session | Registration OTP, completion, `POST /auth/login`, `/auth/refresh`, `/auth/logout` | Registration/login were exercised by backend E2E reports; browser auth is not fully verified. |
| UC-02 | Read and update account profile | Authenticated user views or updates profile data | `GET /users/me`, `GET/PATCH /users/:id/profile` | Routes exist in backend source; frontend profile behavior is not fully verified. |
| UC-03 | Recover account access | User requests a reset and supplies a valid reset token | `POST /auth/forgot-password`, `POST /auth/reset-password` | Backend unit and isolated API tests pass, including refresh-token revocation and new-password login. External email delivery is not verified. |
| UC-04 | Create and switch Workspaces | Owner creates a Workspace and accesses only memberships | `POST/GET /workspaces`, `GET /workspaces/:id` | API creation, owner membership, persistence, and non-member denial passed Phase 5. UI switching is unverified. |
| UC-05 | Manage Workspace members | Owner/Admin adds, changes, or removes members | `/workspaces/:id/members` | Backend operations exist; Phase 5 exercised member addition and persisted owner membership. |
| UC-06 | Create and manage Projects | Workspace Owner/Admin creates a Project with Workspace ownership | `POST/GET /projects`, `GET/PATCH /projects/:id`, archive/restore routes | Project creation, duplicate key conflict, and Workspace isolation passed Phase 5. |
| UC-07 | Manage Project membership | Project admin grants a Workspace member Project access | `/projects/:id/members` | Backend operations exist; not all membership changes were exercised in Phase 5. |
| UC-08 | Configure and display a Board | Project admin maps Project statuses into Board columns and filters | `/projects/:id/boards`, `/boards/:id/columns`, `/boards/:id/filters` | Create, reorder, filter, and database relationships passed Phase 5; UI is limited. |
| UC-09 | Create, assign, and transition Issues | Project member tracks work using Project-owned configuration | `/projects/:id/issues`, `/issues/:id`, `/issues/:id/transition` | API lifecycle and persistence passed Phase 5; frontend only covers part of the flow. |
| UC-10 | Collaborate on Issues | Project members comment, label, relate, and log effort | `/issues/:id/comments`, `/issues/:id/labels`, `/issues/:id/links`, `/issues/:id/worklogs` | API operations and persisted parent links passed Phase 5; full UI is not implemented. |
| UC-11 | Plan and execute a Sprint | Project admin groups Issues, orders work, starts, and completes a Sprint | `/boards/:id/sprints`, `/sprints/:id/issues`, `/sprints/:id/start`, `/sprints/:id/complete` | API lifecycle and persistence passed Phase 5; complete Sprint UI is not implemented. |
| UC-12 | Enforce Workspace isolation | Every protected operation checks Workspace and Project membership | Resource-specific authenticated API routes | Phase 5 verified expected denial across Workspace, Project, Issue, Board, and Sprint routes. |
| UC-13 | Find and filter Issues | Project member searches, filters, sorts, and paginates Issues | `GET /projects/:id/issues` | Backend query contract exists; not every filter combination or frontend state has been verified. |

Detailed backend preconditions, rules, and exception flows remain in [backend use cases](../backend/docs/JIRA_USE_CASES.md). API/frontend status is in [requirements traceability](HYBRA_REQUIREMENTS_TRACEABILITY.md).
