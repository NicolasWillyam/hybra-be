require('dotenv').config({ quiet: true });
const fs = require('node:fs/promises');
const path = require('node:path');
const { Client } = require('pg');

const root = path.resolve(__dirname, '../..');
const database = process.env.DATABASE_NAME ?? '';
if (!/(e2e|test)/i.test(database)) throw new Error('Refusing to verify a database without test/e2e in its name.');
const suffix = database.replace(/[^a-zA-Z0-9_-]/g, '_');
const local = path.join(root, '.local-e2e');
const manifestPath = path.join(local, `${suffix}-jira-seed-manifest.json`);
const credentialsPath = path.join(local, `${suffix}-jira-test-credentials.json`);
const apiUrl = (process.env.E2E_API_URL ?? 'http://localhost:3001/api/v1').replace(/\/$/, '');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

async function api(method, route, token, body) {
  const response = await fetch(`${apiUrl}${route}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(`${method} ${route} returned ${response.status}.`);
  return data;
}

async function main() {
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const credentials = JSON.parse(await fs.readFile(credentialsPath, 'utf8'));
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    options: '-c default_transaction_read_only=on',
  });
  await client.connect();
  let counts;
  let integrity;
  try {
    counts = (await client.query(`
      SELECT
       (SELECT count(*) FROM users WHERE email IN ('alice.e2e.jira@example.com','bob.e2e.jira@example.com','charlie.e2e.jira@example.com','david.e2e.jira@example.com','emma.e2e.jira@example.com','beta.owner.e2e.jira@example.com'))::int users,
       (SELECT count(*) FROM workspaces WHERE name LIKE 'E2E_JIRA_2026%')::int workspaces,
       (SELECT count(*) FROM workspace_members wm JOIN workspaces w ON w.id=wm.workspace_id WHERE w.name LIKE 'E2E_JIRA_2026%')::int workspace_members,
       (SELECT count(*) FROM projects WHERE name LIKE 'E2E_JIRA_2026%')::int projects,
       (SELECT count(*) FROM project_members pm JOIN projects p ON p.id=pm.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int project_members,
       (SELECT count(*) FROM boards WHERE name LIKE 'E2E_JIRA_2026%')::int boards,
       (SELECT count(*) FROM board_columns bc JOIN boards b ON b.id=bc.board_id WHERE b.name LIKE 'E2E_JIRA_2026%')::int board_columns,
       (SELECT count(*) FROM board_filters bf JOIN boards b ON b.id=bf.board_id WHERE b.name LIKE 'E2E_JIRA_2026%')::int board_filters,
       (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int issues,
       (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%' AND i.parent_issue_id IS NOT NULL)::int subtask_children,
       (SELECT count(*) FROM issue_comments c JOIN issues i ON i.id=c.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int comments,
       (SELECT count(*) FROM issue_labels l JOIN projects p ON p.id=l.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int labels,
       (SELECT count(*) FROM issue_label_assignments a JOIN issues i ON i.id=a.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int label_assignments,
       (SELECT count(*) FROM issue_links l JOIN projects p ON p.id=l.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int issue_links,
       (SELECT count(*) FROM issue_worklogs w JOIN issues i ON i.id=w.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int worklogs,
       (SELECT count(DISTINCT w.user_id) FROM issue_worklogs w JOIN issues i ON i.id=w.issue_id JOIN projects p ON p.id=i.project_id WHERE p.name LIKE 'E2E_JIRA_2026%')::int worklog_authors,
       (SELECT count(*) FROM sprints s JOIN boards b ON b.id=s.board_id WHERE b.name LIKE 'E2E_JIRA_2026%')::int sprints,
       (SELECT count(*) FROM sprint_issues si JOIN sprints s ON s.id=si.sprint_id JOIN boards b ON b.id=s.board_id WHERE b.name LIKE 'E2E_JIRA_2026%')::int sprint_issues
    `)).rows[0];
    integrity = (await client.query(`
      SELECT
       (SELECT count(*) FROM projects p WHERE p.name LIKE 'E2E_JIRA_2026%' AND (p.workspace_id IS NULL OR NOT EXISTS(SELECT 1 FROM workspaces w WHERE w.id=p.workspace_id)))::int projects_without_workspace,
       (SELECT count(*) FROM workspaces w WHERE w.name LIKE 'E2E_JIRA_2026%' AND NOT EXISTS(SELECT 1 FROM workspace_members wm WHERE wm.workspace_id=w.id AND wm.user_id=w.owner_id AND wm.role='OWNER'))::int owner_membership_missing,
       (SELECT count(*) FROM issue_label_assignments a JOIN issues i ON i.id=a.issue_id JOIN issue_labels l ON l.id=a.label_id WHERE i.project_id<>l.project_id)::int cross_project_labels,
       (SELECT count(*) FROM issue_links l JOIN issues a ON a.id=l.source_issue_id JOIN issues b ON b.id=l.target_issue_id WHERE a.project_id<>b.project_id)::int cross_project_links,
       (SELECT count(*) FROM projects p WHERE p.name LIKE 'E2E_JIRA_2026%' AND NOT EXISTS(SELECT 1 FROM project_members pm WHERE pm.project_id=p.id AND pm.user_id=p.lead_id))::int lead_missing_project_membership,
       (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id LEFT JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=i.assignee_id WHERE p.name LIKE 'E2E_JIRA_2026%' AND i.assignee_id IS NOT NULL AND pm.user_id IS NULL)::int invalid_assignees,
       (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id LEFT JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=i.reporter_id WHERE p.name LIKE 'E2E_JIRA_2026%' AND i.reporter_id IS NOT NULL AND pm.user_id IS NULL)::int invalid_reporters,
       (SELECT count(*) FROM sprints s JOIN boards b ON b.id=s.board_id WHERE b.name LIKE 'E2E_JIRA_2026%' AND (s.started_at IS NULL OR s.completed_at IS NULL OR s.state<>'CLOSED'))::int sprints_not_completed,
       (SELECT count(*) FROM (SELECT workspace_id,key FROM projects GROUP BY workspace_id,key HAVING count(*)>1) d)::int duplicate_keys_within_workspace,
       (SELECT count(DISTINCT workspace_id) FROM projects WHERE name LIKE 'E2E_JIRA_2026%' AND key='ATLAS')::int atlas_key_workspaces
    `)).rows[0];
  } finally {
    await client.end();
  }

  assert(counts.users === 6 && counts.workspaces === 2 && counts.projects === 3 && counts.boards === 3, 'Expected users, Workspace, Project, or Board counts were not met.');
  assert(counts.issues >= 22 && counts.subtask_children >= 1 && counts.comments >= 4 && counts.labels >= 8 && counts.sprints === 2, 'Expected realistic Jira content counts were not met.');
  assert(counts.worklogs >= 4 && counts.issue_links >= 3 && counts.sprint_issues >= 12, 'Expected collaboration and Sprint relationship counts were not met.');
  assert(Number(integrity.projects_without_workspace) === 0 && Number(integrity.owner_membership_missing) === 0 && Number(integrity.lead_missing_project_membership) === 0, 'Project ownership, Workspace owner membership, or Project lead membership is invalid.');
  assert(Number(integrity.invalid_assignees) === 0 && Number(integrity.invalid_reporters) === 0, 'An Issue assignee or reporter is not a member of its Project.');
  assert(Number(integrity.cross_project_labels) === 0 && Number(integrity.cross_project_links) === 0, 'Cross-Project label/link relationship was found.');
  assert(Number(integrity.sprints_not_completed) === 0 && Number(integrity.duplicate_keys_within_workspace) === 0 && Number(integrity.atlas_key_workspaces) === 2, 'Sprint lifecycle or Project key scope is invalid.');

  const ownerCredential = credentials.users.find((user) => user.key === 'alice');
  const betaCredential = credentials.users.find((user) => user.key === 'betaOwner');
  const session = await api('POST', '/auth/login', undefined, { email: ownerCredential.email, password: credentials.password });
  const ownerToken = session.accessToken;
  const betaSession = await api('POST', '/auth/login', undefined, { email: betaCredential.email, password: credentials.password });
  const betaToken = betaSession.accessToken;
  await api('GET', `/workspaces/${manifest.workspaces.acme}`, ownerToken);
  await api('GET', `/workspaces/${manifest.workspaces.beta}`, betaToken);
  await api('GET', `/projects/${manifest.projects.atlas}`, ownerToken);
  await api('GET', `/projects/${manifest.projects.mobile}`, ownerToken);
  await api('GET', `/projects/${manifest.projects.beta}`, betaToken);
  for (const key of ['scrum','kanban','mobile']) await api('GET', `/boards/${manifest.boards[key]}`, ownerToken);
  for (const issue of manifest.issues) await api('GET', `/issues/${issue.id}`, issue.project === 'beta' ? betaToken : ownerToken);
  for (const id of Object.values(manifest.sprints)) {
    const detail = await api('GET', `/sprints/${id}`, ownerToken);
    assert((detail.sprint ?? detail).state === 'CLOSED', `Sprint ${id} is not closed.`);
  }
  process.stdout.write(`${JSON.stringify({ database, apiUrl, counts, integrity, apiReadback: { workspaces: 2, projects: 3, boards: 3, issues: manifest.issues.length, sprints: Object.keys(manifest.sprints).length }, status: 'PASSED' }, null, 2)}\n`);
}

main().catch((error) => { process.stderr.write(`${error.stack ?? error.message}\n`); process.exitCode = 1; });
