require('dotenv').config({ quiet: true });

const runId = process.env.E2E_RUN_ID ?? '';
const password = process.env.E2E_TEST_PASSWORD ?? '';
const baseUrl = (process.env.E2E_API_URL ?? 'http://localhost:3101/api/v1').replace(/\/$/, '');

if (!/^[a-zA-Z0-9_-]{3,40}$/.test(runId)) {
  throw new Error('Set E2E_RUN_ID to the label used by e2e:seed.');
}
if (!password || password.length < 12) {
  throw new Error('Set E2E_TEST_PASSWORD to the one-off password used by e2e:seed.');
}

const users = Object.fromEntries(['a', 'b', 'c', 'd'].map((letter) => [
  letter,
  `e2e-${runId}-${letter}@workspace.test`,
]));
const fixture = { users: Object.values(users) };
const checks = [];

async function request(method, path, token, body, expected = [200, 201, 204]) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : undefined; } catch { data = text; }
  if (!expected.includes(response.status)) {
    const detail = Array.isArray(data?.message) ? data.message.join('; ') : data?.message;
    throw new Error(`${method} ${path} returned ${response.status}; expected ${expected.join('/')}${detail ? ` (${detail})` : ''}.`);
  }
  return { status: response.status, data };
}

function record(label, value) {
  if (!value || typeof value.id !== 'string') {
    throw new Error(`${label} response did not include a resource ID.`);
  }
  checks.push(label);
  return value;
}

async function login(email) {
  const { data } = await request('POST', '/auth/login', undefined, { email, password });
  if (!data?.accessToken) throw new Error('Login response did not contain an access token.');
  return data.accessToken;
}

async function denied(label, method, path, token, body) {
  const { status } = await request(method, path, token, body, [401, 403, 404]);
  checks.push(`${label}:${status}`);
}

async function main() {
  const [tokenA, tokenB, tokenC, tokenD] = await Promise.all(Object.values(users).map(login));

  const workspaceA = record('workspaceA', (await request('POST', '/workspaces', tokenA, { name: `E2E_WS_A_${runId}` })).data);
  fixture.workspaceA = workspaceA.id;
  await request('GET', `/workspaces/${workspaceA.id}`, tokenA);
  await request('GET', '/workspaces?offset=0&limit=20', tokenA);
  await request('PATCH', `/workspaces/${workspaceA.id}`, tokenA, { name: `E2E_WS_A_${runId}_Updated` });
  await request('POST', `/workspaces/${workspaceA.id}/members`, tokenA, { userId: (await request('GET', '/auth/me', tokenB)).data.userId, role: 'ADMIN' });

  const workspaceB = record('workspaceB', (await request('POST', '/workspaces', tokenC, { name: `E2E_WS_B_${runId}` })).data);
  fixture.workspaceB = workspaceB.id;
  await denied('userD-workspaceA', 'GET', `/workspaces/${workspaceA.id}`, tokenD);

  const projectA = record('projectA', (await request('POST', '/projects', tokenA, {
    workspaceId: workspaceA.id, key: 'DEMO', name: `E2E Project Atlas ${runId}`,
    projectTypeKey: 'SOFTWARE', style: 'TEAM_MANAGED', templateKey: 'SCRUM',
    accessLevel: 'OPEN', defaultAssignee: 'UNASSIGNED',
  })).data);
  fixture.projectA = projectA.id;
  if (projectA.workspaceId !== workspaceA.id) throw new Error('Project A returned an incorrect workspaceId.');
  await request('POST', `/projects/${projectA.id}/members`, tokenA, { userId: (await request('GET', '/auth/me', tokenB)).data.userId, role: 'DEVELOPER' });
  await request('PATCH', `/projects/${projectA.id}`, tokenA, { leadId: (await request('GET', '/auth/me', tokenB)).data.userId, description: `E2E project description ${runId}` });
  await request('PATCH', `/projects/${projectA.id}/members/${(await request('GET', '/auth/me', tokenB)).data.userId}`, tokenA, { role: 'DEVELOPER' });

  const projectB = record('projectB', (await request('POST', '/projects', tokenC, {
    workspaceId: workspaceB.id, key: 'DEMO', name: `E2E Project Nexus ${runId}`,
    projectTypeKey: 'SOFTWARE', style: 'TEAM_MANAGED', templateKey: 'SCRUM',
    accessLevel: 'OPEN', defaultAssignee: 'UNASSIGNED',
  })).data);
  fixture.projectB = projectB.id;
  if (projectB.workspaceId !== workspaceB.id) throw new Error('Project B returned an incorrect workspaceId.');
  await request('POST', '/projects', tokenA, {
    workspaceId: workspaceA.id, key: 'DEMO', name: `E2E Duplicate ${runId}`,
    projectTypeKey: 'SOFTWARE', style: 'TEAM_MANAGED', templateKey: 'SCRUM',
    accessLevel: 'OPEN', defaultAssignee: 'UNASSIGNED',
  }, [409]);
  checks.push('workspace-scoped-project-key');
  await request('GET', `/projects/${projectA.id}`, tokenA);
  await request('GET', '/projects?offset=0&limit=100', tokenA);
  await denied('userC-projectA', 'GET', `/projects/${projectA.id}`, tokenC);

  const issueStatusesA = (await request('GET', `/projects/${projectA.id}/issue-statuses`, tokenA)).data;
  const issueTypesA = (await request('GET', `/projects/${projectA.id}/issue-types`, tokenA)).data;
  const prioritiesA = (await request('GET', `/projects/${projectA.id}/issue-priorities`, tokenA)).data;
  const issueStatusesB = (await request('GET', `/projects/${projectB.id}/issue-statuses`, tokenC)).data;
  const issueTypesB = (await request('GET', `/projects/${projectB.id}/issue-types`, tokenC)).data;
  if (!issueStatusesA.length || !issueTypesA.length || !prioritiesA.length || !issueStatusesB.length || !issueTypesB.length) throw new Error('Project default Issue configuration is missing.');
  checks.push('project-issue-defaults');

  const extraType = record('extraIssueType', (await request('POST', `/projects/${projectA.id}/issue-types`, tokenA, { name: `E2E Type ${runId}`, category: 'TASK' })).data);
  await request('PATCH', `/issue-types/${extraType.id}`, tokenA, { name: `E2E Type Updated ${runId}`, category: 'TASK' });
  await request('DELETE', `/issue-types/${extraType.id}`, tokenA);
  const extraStatus = record('extraIssueStatus', (await request('POST', `/projects/${projectA.id}/issue-statuses`, tokenA, { name: `E2E Review ${runId}`, category: 'TO_DO', position: 99 })).data);
  await request('PATCH', `/issue-statuses/${extraStatus.id}`, tokenA, { name: `E2E Review Updated ${runId}`, category: 'TO_DO' });
  await request('DELETE', `/issue-statuses/${extraStatus.id}`, tokenA);
  const extraPriority = record('extraIssuePriority', (await request('POST', `/projects/${projectA.id}/issue-priorities`, tokenA, { name: `E2E Priority ${runId}`, level: 10 })).data);
  await request('PATCH', `/issue-priorities/${extraPriority.id}`, tokenA, { name: `Prio Upd ${runId}`, level: 10 });
  await request('DELETE', `/issue-priorities/${extraPriority.id}`, tokenA);
  checks.push('issue-configuration-create-update-delete');

  const boardA = record('boardA', (await request('POST', `/projects/${projectA.id}/boards`, tokenA, { name: `E2E Board ${runId}`, type: 'SCRUM', isDefault: true })).data);
  fixture.boardA = boardA.id;
  const boardB = record('boardB', (await request('POST', `/projects/${projectB.id}/boards`, tokenC, { name: `E2E Board B ${runId}`, type: 'SCRUM' })).data);
  fixture.boardB = boardB.id;
  const columns = [];
  for (const [index, status] of issueStatusesA.slice(0, 3).entries()) {
    columns.push(record(`boardColumn${index + 1}`, (await request('POST', `/boards/${boardA.id}/columns`, tokenA, { name: status.name, statusId: status.id, position: index })).data));
  }
  await request('PATCH', `/boards/${boardA.id}/columns/reorder`, tokenA, { ids: columns.map((column) => column.id).reverse() });
  const listedColumns = (await request('GET', `/boards/${boardA.id}/columns`, tokenA)).data;
  if (listedColumns.length !== columns.length || listedColumns[0].id !== columns[2].id) throw new Error('Board column listing did not return the persisted reordered columns.');
  const filter = record('boardFilter', (await request('POST', `/boards/${boardA.id}/filters`, tokenA, {
    name: `E2E Filter ${runId}`,
    query: { match: 'ALL', conditions: [{ field: 'statusId', operator: 'EQ', value: issueStatusesA[0].id }] },
  })).data);
  await request('PATCH', `/boards/${boardA.id}/filters/${filter.id}`, tokenA, { name: `E2E Filter Updated ${runId}` });
  await request('GET', `/boards/${boardA.id}/filters`, tokenA);
  const disposableFilter = record('disposableBoardFilter', (await request('POST', `/boards/${boardA.id}/filters`, tokenA, {
    name: `E2E Delete Filter ${runId}`,
    query: { match: 'ALL', conditions: [{ field: 'statusId', operator: 'EQ', value: issueStatusesA[0].id }] },
  })).data);
  await request('DELETE', `/boards/${boardA.id}/filters/${disposableFilter.id}`, tokenA);
  await request('PATCH', `/boards/${boardA.id}`, tokenA, { description: `E2E board ${runId}` });
  checks.push('board-columns-and-filter');

  const issue1 = record('issue1', (await request('POST', `/projects/${projectA.id}/issues`, tokenA, {
    summary: `E2E_${runId}_ISSUE_001`, description: 'Created via authenticated API E2E.',
    issueTypeId: issueTypesA.find((item) => item.category === 'TASK')?.id,
  })).data);
  const issue2 = record('issue2', (await request('POST', `/projects/${projectA.id}/issues`, tokenA, { summary: `E2E_${runId}_ISSUE_002` })).data);
  fixture.issuesA = [issue1.id, issue2.id];
  const issueB = record('issueB', (await request('POST', `/projects/${projectB.id}/issues`, tokenC, { summary: `E2E_${runId}_ISSUE_B_001` })).data);
  fixture.issueB = issueB.id;
  fixture.issueBKey = issueB.issueKey;
  await request('POST', `/projects/${projectA.id}/issues`, tokenA, { summary: `E2E_${runId}_INVALID_TYPE`, issueTypeId: issueTypesB[0].id }, [400]);
  checks.push('cross-project-issue-type-rejected');
  await request('GET', `/issues/${issue1.id}`, tokenA);
  await request('GET', `/projects/${projectA.id}/issues?offset=0&limit=20&sort=issueNumber&direction=ASC`, tokenA);
  const updatedIssue = await request('PATCH', `/issues/${issue1.id}`, tokenA, { summary: `E2E_${runId}_ISSUE_001_UPDATED`, assigneeId: (await request('GET', '/auth/me', tokenB)).data.userId });
  fixture.issue1Key = updatedIssue.data.issueKey;
  await request('PATCH', `/issues/${issue1.id}`, tokenB, { description: `Updated by authorized Project member ${runId}` });
  await request('POST', `/issues/${issue1.id}/transition`, tokenA, { statusId: issueStatusesA.find((item) => item.category === 'IN_PROGRESS')?.id ?? issueStatusesA[0].id });

  const labelA = record('labelA', (await request('POST', `/projects/${projectA.id}/labels`, tokenA, { name: `e2e-${runId}`, color: '#2457D6' })).data);
  const labelB = record('labelB', (await request('POST', `/projects/${projectB.id}/labels`, tokenC, { name: `e2e-b-${runId}` })).data);
  fixture.labelA = labelA.id;
  fixture.labelB = labelB.id;
  await request('POST', `/issues/${issue1.id}/labels/${labelA.id}`, tokenA);
  const issueLabels = (await request('GET', `/issues/${issue1.id}/labels`, tokenA)).data;
  if (!issueLabels.some((label) => label.id === labelA.id)) throw new Error('Issue label listing did not return the assigned Project Label.');
  await request('POST', `/issues/${issue1.id}/labels/${labelB.id}`, tokenA, undefined, [400]);
  checks.push('cross-project-label-rejected');
  await request('PATCH', `/labels/${labelA.id}`, tokenA, { name: `e2e-updated-${runId}`, color: '#2457D6' });
  await request('GET', `/projects/${projectA.id}/labels`, tokenA);

  const comment = record('comment', (await request('POST', `/issues/${issue1.id}/comments`, tokenA, { content: `E2E comment ${runId}` })).data);
  fixture.comment = comment.id;
  await request('GET', `/issues/${issue1.id}/comments`, tokenA);
  await request('PATCH', `/issues/${issue1.id}/comments/${comment.id}`, tokenA, { content: `E2E edited comment ${runId}` });
  const disposableComment = record('disposableComment', (await request('POST', `/issues/${issue1.id}/comments`, tokenA, { content: `E2E disposable comment ${runId}` })).data);
  await request('DELETE', `/issues/${issue1.id}/comments/${disposableComment.id}`, tokenA);

  const worklog = record('worklog', (await request('POST', `/issues/${issue1.id}/worklogs`, tokenA, { timeSpentSeconds: 120, startedAt: new Date().toISOString(), description: `E2E worklog ${runId}` })).data);
  fixture.worklog = worklog.id;
  await request('GET', `/issues/${issue1.id}/worklogs?offset=0&limit=20`, tokenA);
  await request('PATCH', `/worklogs/${worklog.id}`, tokenA, { timeSpentSeconds: 180, description: `E2E updated worklog ${runId}` });
  const disposableWorklog = record('disposableWorklog', (await request('POST', `/issues/${issue1.id}/worklogs`, tokenA, { timeSpentSeconds: 60, startedAt: new Date().toISOString(), description: `E2E disposable worklog ${runId}` })).data);
  await request('DELETE', `/worklogs/${disposableWorklog.id}`, tokenA);

  const link = record('issueLink', (await request('POST', `/issues/${issue1.id}/links`, tokenA, { targetIssueId: issue2.id, linkType: 'RELATES_TO' })).data);
  fixture.issueLink = link.id;
  await request('GET', `/issues/${issue1.id}/links`, tokenA);

  const today = new Date();
  const end = new Date(today.getTime() + 86400000);
  const isoDate = (date) => date.toISOString().slice(0, 10);
  const sprint = record('sprintA', (await request('POST', `/boards/${boardA.id}/sprints`, tokenA, { name: `E2E Sprint ${runId}`, startDate: isoDate(today), endDate: isoDate(end) })).data);
  fixture.sprintA = sprint.id;
  await request('POST', `/sprints/${sprint.id}/issues`, tokenA, { issueId: issue1.id });
  await request('POST', `/sprints/${sprint.id}/issues`, tokenA, { issueId: issue2.id });
  await request('PATCH', `/sprints/${sprint.id}`, tokenA, { goal: `E2E goal ${runId}` });
  const sprintDetail = (await request('GET', `/sprints/${sprint.id}`, tokenA)).data;
  const sprintIssueIds = (sprintDetail.issues ?? []).map((entry) => entry.issueId);
  if (sprintIssueIds.length !== 2) throw new Error('Sprint detail did not return both linked Issues.');
  await request('PATCH', `/sprints/${sprint.id}/issues/reorder`, tokenA, { issueIds: sprintIssueIds.reverse() });
  await request('POST', `/sprints/${sprint.id}/start`, tokenA);
  await request('POST', `/sprints/${sprint.id}/complete`, tokenA);

  const sprintB = record('sprintB', (await request('POST', `/boards/${boardB.id}/sprints`, tokenC, { name: `E2E Sprint B ${runId}`, startDate: isoDate(today), endDate: isoDate(end) })).data);
  fixture.sprintB = sprintB.id;
  await denied('userC-issueA-read', 'GET', `/issues/${issue1.id}`, tokenC);
  await denied('userC-issueA-update', 'PATCH', `/issues/${issue1.id}`, tokenC, { summary: 'unauthorized update' });
  await denied('userC-boardA-read', 'GET', `/boards/${boardA.id}`, tokenC);
  await denied('userC-sprintA-read', 'GET', `/sprints/${sprint.id}`, tokenC);
  await denied('userC-commentA-update', 'PATCH', `/issues/${issue1.id}/comments/${comment.id}`, tokenC, { content: 'unauthorized edit' });
  await denied('userC-cross-workspace-label', 'POST', `/issues/${issue1.id}/labels/${labelB.id}`, tokenC);
  await denied('userC-cross-project-sprint-issue', 'POST', `/sprints/${sprint.id}/issues`, tokenC, { issueId: issueB.id });
  await denied('userD-worklog-id', 'GET', `/issues/${issue1.id}/worklogs?offset=0&limit=20`, tokenD);
  await denied('userD-issue-link-id', 'DELETE', `/issues/${issue1.id}/links/${link.id}`, tokenD);
  await denied('userD-projectA', 'GET', `/projects/${projectA.id}`, tokenD);

  await request('POST', `/projects/${projectA.id}/archive`, tokenA);
  const archivedProject = (await request('GET', `/projects/${projectA.id}`, tokenA)).data;
  if (archivedProject.status !== 'ARCHIVED') throw new Error('Project archive did not persist its status.');
  await request('PATCH', `/issues/${issue1.id}`, tokenA, { summary: 'write to archived Project' }, [409]);
  await request('PATCH', `/boards/${boardA.id}`, tokenA, { name: 'write to archived Project' }, [409]);
  await request('POST', `/projects/${projectA.id}/restore`, tokenA);
  const restoredProject = (await request('GET', `/projects/${projectA.id}`, tokenA)).data;
  if (restoredProject.status !== 'ACTIVE') throw new Error('Project restore did not persist its status.');

  await request('POST', `/workspaces/${workspaceA.id}/archive`, tokenA);
  await request('GET', `/projects/${projectA.id}`, tokenA, undefined, [409]);
  await request('GET', `/issues/${issue1.id}`, tokenA, undefined, [409]);
  await request('GET', `/boards/${boardA.id}`, tokenA, undefined, [409]);
  await request('GET', `/sprints/${sprint.id}`, tokenA, undefined, [409]);
  checks.push('archived-workspace-blocks-all-child-resources');

  checks.push('workspace-project-issue-board-sprint-e2e');
  process.stdout.write(`${JSON.stringify({ runId, fixture, checks }, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
