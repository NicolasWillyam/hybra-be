# Backend Workspace Isolation

## Persisted relationship

`projects.workspace_id` is introduced by migration `1793430000000-AddWorkspaceOwnershipToProjects`. It has a foreign key to `workspaces.id`, an index, and a Workspace-scoped unique key index (`workspace_id, key`). New Project requests require `workspaceId`; creation checks for an active Workspace and an OWNER or ADMIN Workspace membership, then saves the Project and creator Project membership in one transaction. The creator remains subject to Project-role checks for subsequent operations.

Existing Projects are left with `workspace_id = NULL` by design. The current `jira-pro` database had 19 Projects and 4 Workspaces before this migration; neither Projects nor their old membership records contain a verified Workspace mapping. Do not backfill by guess or make the column NOT NULL until operators provide a reviewed Project-to-Workspace mapping. Unassigned Projects are concealed by the shared authorization service and are omitted from user-scoped Project listing.

## Authorization boundaries

- Workspace reads require Workspace membership. Update/member-management requires OWNER or ADMIN; archive requires OWNER.
- Project access requires both Workspace membership and Project membership. Workspace membership alone does not grant Project access.
- Project creation requires Workspace OWNER/ADMIN. The creator is added as Project ADMIN atomically.
- A Project member must first be a Workspace member. A non-null Project lead must also have Project and Workspace membership.
- Issue, configuration, label, comment, worklog, Issue Link, Board, Board-column/filter, and Sprint use cases resolve the parent Project and use `ProjectAuthorizationService`; child IDs are checked against their actual parent records.
- Writes to archived Workspaces are blocked. Project reads remain available to authorized members after Project archival, while writes are blocked. The restore endpoint has an explicit authorization path for archived Projects.
- Issue Link storage enforces same-Project links with composite foreign keys. Sprint and label assignments also use Project-qualified foreign keys.

Frontend permission checks remain UX only. The backend owns these checks.

## Migration and recovery

1. Back up the target database and inspect the list of Projects with missing `workspace_id` after migration.
2. Establish each mapping from an authoritative business record or obtain an operator-approved mapping file.
3. Validate each mapped Workspace exists and has the intended owner/membership.
4. Apply reviewed mappings transactionally.
5. Verify no null ownership remains, then add a separate migration making `workspace_id` NOT NULL.

The initial migration is intentionally nullable so it preserves existing records without assigning arbitrary tenants. Rollback removes the new ownership index, foreign key, and column; the prior global Project key index can only be restored if no duplicate keys exist across Workspaces. The migration does not discard old Project data.

## E2E database safety

Use `npm run e2e:create-db` to create a new `jira_e2e_*` database. Migrate and seed it before running `e2e:seed`, `e2e:run`, and `e2e:verify-db`. Cleanup is guarded by both a strict database name prefix and `E2E_CLEANUP_CONFIRM=DROP`; it refuses databases containing records outside the E2E namespace.
