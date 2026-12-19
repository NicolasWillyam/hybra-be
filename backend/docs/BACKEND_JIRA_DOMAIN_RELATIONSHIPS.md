# HYBRA Domain Relationship Map

```text
Workspace ──< WorkspaceMember
    └───────< Project ──< ProjectMember
                 ├─────< IssueType / IssueStatus / IssuePriority / Label
                 ├─────< Board ──< BoardColumn / BoardFilter
                 │          └──── Sprint ──< SprintIssue >── Issue
                 └─────< Issue ──< Comment / Worklog / LabelAssignment / IssueLink
```

## Database ownership checks

| Record | Owner chain / constraint |
|---|---|
| Project | `projects.workspace_id -> workspaces.id`; nullable only for legacy rows awaiting reviewed mapping |
| Issue | `issues.project_id -> projects.id`; composite `(project_id, configuration_id)` references keep type/status/priority inside the same Project |
| Label assignment | Composite Project-qualified foreign keys require the Issue and Label to belong to the same Project |
| Board | `boards.project_id -> projects.id`; columns bind to status IDs from that Project in the application layer |
| Sprint | Composite `(project_id, board_id)` foreign key; sprint issue join has Project-qualified references to both Sprint and Issue |
| Comment / Worklog | Child row points to Issue; use cases resolve Issue -> Project -> Workspace before access |
| Issue Link | Both Issue foreign keys include the same `project_id`; self-links are rejected and duplicate links are constrained |

The database does not store Workspace IDs redundantly on every child. The backend resolves child ownership through Project. This avoids duplicated tenant IDs that could disagree with the parent relationship.

## Workflow invariants

- Workspace and Project memberships are independent. Access to a Project requires both memberships and an applicable Project role.
- Type, status, and priority are Project-scoped; Issue creation and update validate references against the owning Project.
- Labels are Project-scoped; assignment checks Project equality and the join table enforces it again.
- Open Sprint assignment and reordering use Project-qualified rows. Sprint lifecycle transitions are validated in the Sprint use case.
- Comments and Worklogs derive authors from authenticated identity. Edits and deletion validate ownership/role and verify the child record belongs to the path Issue.
- Project keys may repeat between Workspaces and must remain unique inside one Workspace. Issue keys are unique inside one Project.
