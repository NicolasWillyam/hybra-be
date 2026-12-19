-- Read-only verifier for scripts/e2e/seed-realistic-jira.cjs.
-- Run with psql against the dedicated jira_e2e_* database after API seeding.

SELECT 'users' AS entity, count(*) AS records
FROM users WHERE email LIKE '%e2e.jira@example.com' OR email='beta.owner.e2e.jira@example.com'
UNION ALL SELECT 'workspaces', count(*) FROM workspaces WHERE name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'workspace_members', count(*) FROM workspace_members wm JOIN workspaces w ON w.id=wm.workspace_id WHERE w.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'projects', count(*) FROM projects WHERE name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'project_members', count(*) FROM project_members pm JOIN projects p ON p.id=pm.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'boards', count(*) FROM boards WHERE name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'board_columns', count(*) FROM board_columns bc JOIN boards b ON b.id=bc.board_id WHERE b.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'board_filters', count(*) FROM board_filters bf JOIN boards b ON b.id=bf.board_id WHERE b.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'issues', count(*) FROM issues i JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'comments', count(*) FROM issue_comments c JOIN issues i ON i.id=c.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'labels', count(*) FROM issue_labels l JOIN projects p ON p.id=l.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'label_assignments', count(*) FROM issue_label_assignments la JOIN issues i ON i.id=la.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'issue_links', count(*) FROM issue_links l JOIN projects p ON p.id=l.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'worklogs', count(*) FROM issue_worklogs wl JOIN issues i ON i.id=wl.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'sprints', count(*) FROM sprints s JOIN boards b ON b.id=s.board_id WHERE b.name LIKE 'E2E_JIRA_2026%'
UNION ALL SELECT 'sprint_issues', count(*) FROM sprint_issues si JOIN sprints s ON s.id=si.sprint_id JOIN boards b ON b.id=s.board_id WHERE b.name LIKE 'E2E_JIRA_2026%'
ORDER BY entity;

-- Ownership and reference integrity checks. Each violation count must be zero.
SELECT 'projects_without_workspace' AS check_name, count(*) AS violations
FROM projects p WHERE p.name LIKE 'E2E_JIRA_2026%' AND (p.workspace_id IS NULL OR NOT EXISTS (SELECT 1 FROM workspaces w WHERE w.id=p.workspace_id))
UNION ALL SELECT 'owner_missing_owner_membership', count(*) FROM workspaces w
WHERE w.name LIKE 'E2E_JIRA_2026%' AND NOT EXISTS (SELECT 1 FROM workspace_members wm WHERE wm.workspace_id=w.id AND wm.user_id=w.owner_id AND wm.role='OWNER')
UNION ALL SELECT 'boards_without_project', count(*) FROM boards b WHERE b.name LIKE 'E2E_JIRA_2026%' AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.id=b.project_id)
UNION ALL SELECT 'issues_without_project', count(*) FROM issues i JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%' AND (i.project_id IS NULL OR NOT EXISTS (SELECT 1 FROM projects p2 WHERE p2.id=i.project_id))
UNION ALL SELECT 'cross_project_label_assignments', count(*) FROM issue_label_assignments la JOIN issues i ON i.id=la.issue_id JOIN issue_labels l ON l.id=la.label_id WHERE i.project_id<>l.project_id
UNION ALL SELECT 'cross_project_issue_links', count(*) FROM issue_links l JOIN issues a ON a.id=l.source_issue_id JOIN issues b ON b.id=l.target_issue_id WHERE a.project_id<>b.project_id
UNION ALL SELECT 'duplicate_project_keys_within_workspace', count(*) FROM (SELECT workspace_id,key FROM projects GROUP BY workspace_id,key HAVING count(*)>1) duplicates
ORDER BY check_name;

-- Key reuse across Workspaces is an expected positive check for this fixture.
SELECT key, count(DISTINCT workspace_id) AS workspaces, count(*) AS projects
FROM projects WHERE name LIKE 'E2E_JIRA_2026%' AND key='ATLAS'
GROUP BY key;
