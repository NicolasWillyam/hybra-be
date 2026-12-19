require('dotenv').config({ quiet: true });
const fs = require('node:fs/promises');
const path = require('node:path');
const database = process.env.DATABASE_NAME ?? '';
if (!/(e2e|test)/i.test(database)) throw new Error('Refusing to run security scenarios outside a test/e2e database.');
const root = path.resolve(__dirname, '../..');
const suffix = database.replace(/[^a-zA-Z0-9_-]/g, '_');
const local = path.join(root, '.local-e2e');
const manifestPath = path.join(local, `${suffix}-jira-seed-manifest.json`);
const credentialsPath = path.join(local, `${suffix}-jira-test-credentials.json`);
const apiUrl = (process.env.E2E_API_URL ?? 'http://localhost:3001/api/v1').replace(/\/$/, '');
const outcomes = [];

async function request(method, route, token, body, expected) {
  const response = await fetch(`${apiUrl}${route}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!expected.includes(response.status)) throw new Error(`${method} ${route}: got ${response.status}; expected ${expected.join('/')}.`);
  outcomes.push({ method, route, actual: response.status, result: response.status < 300 ? 'ALLOWED' : 'DENIED' });
  return { status: response.status, data };
}

async function main() {
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const credentials = JSON.parse(await fs.readFile(credentialsPath, 'utf8'));
  const login = async (key) => (await request('POST', '/auth/login', undefined, { email: credentials.users.find((user) => user.key === key).email, password: credentials.password }, [200])).data;
  const alice = await login('alice');
  const betaOwner = await login('betaOwner');
  const charlie = await login('charlie');
  const atlasIssue = manifest.issues.find((issue) => issue.project === 'atlas');
  const betaIssue = manifest.issues.find((issue) => issue.project === 'beta');
  const atlasLabelList = await request('GET', `/projects/${manifest.projects.atlas}/labels`, alice.accessToken, undefined, [200]);
  const betaLabelList = await request('GET', `/projects/${manifest.projects.beta}/labels`, betaOwner.accessToken, undefined, [200]);
  let betaLabel = betaLabelList.data.find((label) => label.name === 'e2e_jira_2026-beta-only');
  if (!betaLabel) betaLabel = (await request('POST', `/projects/${manifest.projects.beta}/labels`, betaOwner.accessToken, { name: 'e2e_jira_2026-beta-only', color: '#5E4DB2' }, [201])).data;
  manifest.labels.betaTenant = betaLabel.id;
  const tests = [
    ['unauthenticated-project-read', 'GET', `/projects/${manifest.projects.atlas}`, undefined, undefined, [401]],
    ['beta-user-project-read', 'GET', `/projects/${manifest.projects.atlas}`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-issue-read', 'GET', `/issues/${atlasIssue.id}`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-issue-update', 'PATCH', `/issues/${atlasIssue.id}`, betaOwner.accessToken, { summary: 'unauthorized' }, [403]],
    ['beta-user-board-read', 'GET', `/boards/${manifest.boards.scrum}`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-board-update', 'PATCH', `/boards/${manifest.boards.scrum}`, betaOwner.accessToken, { description: 'unauthorized' }, [403]],
    ['beta-user-sprint-read', 'GET', `/sprints/${manifest.sprints.foundation}`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-comment-list', 'GET', `/issues/${atlasIssue.id}/comments`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-comment-update', 'PATCH', `/issues/${atlasIssue.id}/comments/${manifest.comments[0]}`, betaOwner.accessToken, { content: 'unauthorized' }, [403]],
    ['beta-user-worklog-update-by-id', 'PATCH', `/worklogs/${manifest.worklogs[0].id}`, betaOwner.accessToken, { description: 'unauthorized' }, [403]],
    ['beta-user-issue-link-delete-by-id', 'DELETE', `/issues/${atlasIssue.id}/links/${manifest.issueLinks[0]}`, betaOwner.accessToken, undefined, [403]],
    ['beta-user-add-foreign-issue-to-sprint', 'POST', `/sprints/${manifest.sprints.foundation}/issues`, betaOwner.accessToken, { issueId: betaIssue.id }, [403]],
    ['workspace-member-owner-only-archive', 'POST', `/workspaces/${manifest.workspaces.acme}/archive`, charlie.accessToken, undefined, [403]],
    ['beta-user-workspace-read', 'GET', `/workspaces/${manifest.workspaces.acme}`, betaOwner.accessToken, undefined, [403]],
    ['owner-cross-project-label-assignment', 'POST', `/issues/${atlasIssue.id}/labels/${betaLabel.id}`, alice.accessToken, undefined, [400]],
    ['project-developer-project-update', 'PATCH', `/projects/${manifest.projects.atlas}`, charlie.accessToken, { description: 'unauthorized' }, [403]],
  ];
  for (const [name, method, route, token, body, expected] of tests) {
    const before = outcomes.length;
    await request(method, route, token, body, expected);
    outcomes[before].scenario = name;
  }
  await request('GET', `/projects/${manifest.projects.atlas}`, alice.accessToken, undefined, [200]);
  outcomes[outcomes.length - 1].scenario = 'owner-positive-project-read';
  const scenarioOutcomes = outcomes.filter((item) => item.scenario);
  manifest.securityChecks = scenarioOutcomes;
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, { mode: 0o600 });
  process.stdout.write(`${JSON.stringify({ total: scenarioOutcomes.length, denied: scenarioOutcomes.filter((item) => item.result === 'DENIED').length, allowed: scenarioOutcomes.filter((item) => item.result === 'ALLOWED').length, outcomes: scenarioOutcomes }, null, 2)}\n`);
}

main().catch((error) => { process.stderr.write(`${error.stack ?? error.message}\n`); process.exitCode = 1; });
