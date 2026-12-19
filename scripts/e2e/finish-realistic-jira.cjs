require('dotenv').config({ quiet: true });
const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const database = process.env.DATABASE_NAME ?? '';
if (!/(e2e|test)/i.test(database)) throw new Error('Refusing to execute outside a test/e2e database.');
const local = path.join(root, '.local-e2e');
const suffix = database.replace(/[^a-zA-Z0-9_-]/g, '_');
const manifestPath = path.join(local, `${suffix}-jira-seed-manifest.json`);
const credentialsPath = path.join(local, `${suffix}-jira-test-credentials.json`);
const baseUrl = (process.env.E2E_API_URL ?? 'http://localhost:3001/api/v1').replace(/\/$/, '');
const checks = [];

async function request(method, route, token, body, expected = [200,201,204]) {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!expected.includes(response.status)) throw new Error(`${method} ${route}: ${response.status} ${JSON.stringify(data)}`);
  return { status: response.status, data };
}

async function main() {
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const credentials = JSON.parse(await fs.readFile(credentialsPath, 'utf8'));
  const people = Object.fromEntries(credentials.users.map((user) => [user.key, user]));
  const tokens = {};
  for (const [key, user] of Object.entries(people)) {
    tokens[key] = (await request('POST', '/auth/login', undefined, { email: user.email, password: credentials.password })).data;
  }
  const ownerToken = tokens.alice.accessToken;
  const members = ['foundation','issueBoard'];
  const sprintGroups = { foundation: [1,2,3,4,5,7], issueBoard: [12,13,14,15,16,17] };
  const today = new Date();
  const date = (offset) => new Date(today.getTime() + offset * 86400000).toISOString().slice(0,10);
  const boardId = manifest.boards.scrum;
  let boardSprints = (await request('GET', `/boards/${boardId}/sprints`, ownerToken)).data;
  for (let sequence = 0; sequence < members.length; sequence += 1) {
    const key = members[sequence];
    const name = key === 'foundation' ? 'Sprint 1 - Authentication and Workspace Foundation' : 'Sprint 2 - Issue and Board Management';
    let sprint = boardSprints.find((item) => item.name === `E2E_JIRA_2026_${name}`);
    if (!sprint) {
      sprint = (await request('POST', `/boards/${boardId}/sprints`, ownerToken, {
        name: `E2E_JIRA_2026_${name}`,
        goal: key === 'foundation' ? 'Complete authentication and Workspace foundation.' : 'Deliver core issue and board workflow.',
        startDate: date(key === 'foundation' ? -7 : 8), endDate: date(key === 'foundation' ? 7 : 22),
      }, [201])).data;
      boardSprints.push(sprint);
    }
    manifest.sprints[key] = sprint.id;
    const wanted = sprintGroups[key].map((index) => manifest.issues[index].id);
    let fullDetail = (await request('GET', `/sprints/${sprint.id}`, ownerToken)).data;
    let detail = fullDetail.sprint ?? fullDetail;
    const assigned = new Set((fullDetail.issues ?? []).map((item) => item.issueId));
    for (const issueId of wanted) if (!assigned.has(issueId)) await request('POST', `/sprints/${sprint.id}/issues`, ownerToken, { issueId }, [201]);
    if (detail.state !== 'CLOSED') {
      await request('PATCH', `/sprints/${sprint.id}/issues/reorder`, ownerToken, { issueIds: wanted.slice().reverse() }, [200]);
      fullDetail = (await request('GET', `/sprints/${sprint.id}`, ownerToken)).data;
      detail = fullDetail.sprint ?? fullDetail;
      if (detail.state === 'FUTURE') await request('POST', `/sprints/${sprint.id}/start`, ownerToken, undefined, [200,201,204]);
      for (const issueId of wanted.slice(0,2)) await request('POST', `/issues/${issueId}/transition`, ownerToken, { statusId: manifest.statuses.Done }, [200,201]);
      fullDetail = (await request('GET', `/sprints/${sprint.id}`, ownerToken)).data;
      detail = fullDetail.sprint ?? fullDetail;
      if (detail.state !== 'CLOSED') await request('POST', `/sprints/${sprint.id}/complete`, ownerToken, undefined, [200,201,204]);
    }
    checks.push(`sprint-${key}-closed`);
  }

  const betaToken = tokens.betaOwner.accessToken;
  await request('GET', `/projects/${manifest.projects.atlas}`, ownerToken);
  checks.push('owner-project-read');
  const denied = async (label, method, route, token, body, statuses = [401,403,404]) => {
    const result = await request(method, route, token, body, statuses);
    checks.push(`${label}:${result.status}`);
  };
  await denied('unauthenticated-project', 'GET', `/projects/${manifest.projects.atlas}`, undefined, undefined, [401]);
  await denied('beta-cannot-read-atlas', 'GET', `/projects/${manifest.projects.atlas}`, betaToken);
  await denied('beta-cannot-read-atlas-issue', 'GET', `/issues/${manifest.issues[0].id}`, betaToken);
  await denied('beta-cannot-read-atlas-board', 'GET', `/boards/${boardId}`, betaToken);
  await denied('workspace-member-cannot-archive', 'POST', `/workspaces/${manifest.workspaces.acme}/archive`, tokens.charlie.accessToken);
  await denied('beta-cannot-read-acme-workspace', 'GET', `/workspaces/${manifest.workspaces.acme}`, betaToken);
  const refresh = (await request('POST', '/auth/refresh', undefined, { refreshToken: tokens.betaOwner.refreshToken })).data;
  await request('POST', '/auth/logout', refresh.accessToken, undefined, [204]);
  await denied('logout-revokes-access', 'GET', `/workspaces/${manifest.workspaces.beta}`, refresh.accessToken, undefined, [401,403]);
  checks.push('authentication-refresh-logout');
  manifest.checks = [...(manifest.checks ?? []), ...checks];
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, { mode: 0o600 });
  process.stdout.write(`${JSON.stringify({ completed: true, manifest: manifestPath, sprints: manifest.sprints, checks }, null, 2)}\n`);
}

main().catch((error) => { process.stderr.write(`${error.stack ?? error.message}\n`); process.exitCode = 1; });
