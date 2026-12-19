require('dotenv').config({ quiet: true });

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const localDir = path.join(root, '.local-e2e');
const artifactName = (process.env.DATABASE_NAME ?? process.env.E2E_RUN_ID ?? 'local').replace(/[^a-zA-Z0-9_-]/g, '_');
const outbox = path.join(localDir, `${artifactName}-mail-outbox.jsonl`);
const manifestPath = path.join(localDir, `${artifactName}-jira-seed-manifest.json`);
const credentialsPath = path.join(localDir, `${artifactName}-jira-test-credentials.json`);
const baseUrl = (process.env.E2E_API_URL ?? 'http://localhost:3001/api/v1').replace(/\/$/, '');
const dryRun = process.argv.includes('--dry-run');
const verifyOnly = process.argv.includes('--verify-only');
const seedLabel = 'E2E_JIRA_2026';
const generated = { prefix: seedLabel, apiUrl: baseUrl, users: {}, workspaces: {}, projects: {}, boards: {}, boardFilters: {}, issueTypes: {}, statuses: {}, priorities: {}, issues: [], labels: {}, sprints: {}, comments: [], worklogs: [], issueLinks: [] };
const checks = [];

const people = [
  { key: 'alice', name: 'Alice Owner', username: 'e2e_jira_alice', email: 'alice.e2e.jira@example.com', responsibility: 'Workspace owner' },
  { key: 'bob', name: 'Bob Admin', username: 'e2e_jira_bob', email: 'bob.e2e.jira@example.com', responsibility: 'Workspace administrator' },
  { key: 'charlie', name: 'Charlie Developer', username: 'e2e_jira_charlie', email: 'charlie.e2e.jira@example.com', responsibility: 'Backend developer' },
  { key: 'david', name: 'David QA', username: 'e2e_jira_david', email: 'david.e2e.jira@example.com', responsibility: 'QA engineer' },
  { key: 'emma', name: 'Emma Product', username: 'e2e_jira_emma', email: 'emma.e2e.jira@example.com', responsibility: 'Product manager' },
  { key: 'betaOwner', name: 'Beta Workspace Owner', username: 'e2e_jira_beta_owner', email: 'beta.owner.e2e.jira@example.com', responsibility: 'Separate tenant owner' },
];

function saveManifest() {
  return fs.writeFile(manifestPath, `${JSON.stringify(generated, null, 2)}\n`, { mode: 0o600 });
}

async function request(method, route, token, body, expected = [200, 201, 204]) {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!expected.includes(response.status)) {
    const message = Array.isArray(data?.message) ? data.message.join('; ') : data?.message;
    throw new Error(`${method} ${route}: received ${response.status}, expected ${expected.join('/')} ${message ?? ''}`.trim());
  }
  return { status: response.status, data };
}

async function createAccount(person, password) {
  await request('POST', '/auth/register/request-otp', undefined, { email: person.email }, [200]);
  const lines = (await fs.readFile(outbox, 'utf8')).split(/\r?\n/).filter(Boolean);
  const mailIndex = lines.map((line) => JSON.parse(line)).findLastIndex((mail) => mail.email === person.email && mail.type === 'registration-otp');
  if (mailIndex < 0) throw new Error(`No local registration message was delivered for ${person.email}. Check the server E2E_LOCAL_EMAIL_OUTBOX configuration.`);
  const mail = JSON.parse(lines[mailIndex]);
  const verified = await request('POST', '/auth/register/verify-otp', undefined, { email: person.email, otp: mail.otp }, [200]);
  const completed = await request('POST', '/auth/register/complete', undefined, { registrationTicket: verified.data.registrationTicket, password, username: person.username }, [201]);
  const profile = completed.data.user ?? completed.data;
  if (!profile.id) throw new Error(`Registration response omitted the user ID for ${person.key}.`);
  generated.users[person.key] = { id: profile.id, email: person.email, username: person.username, responsibility: person.responsibility };
  checks.push(`registration+otp:${person.key}`);
  await saveManifest();
  return profile.id;
}

async function login(email, password) {
  const { data } = await request('POST', '/auth/login', undefined, { email, password }, [200]);
  if (!data.accessToken || !data.refreshToken) throw new Error(`Login for ${email} omitted session tokens.`);
  return data;
}

async function created(bucket, name, result) {
  const id = result?.id;
  if (!id) throw new Error(`${name} response did not contain an ID.`);
  bucket[name] = id;
  await saveManifest();
  return result;
}

async function denied(label, method, route, token, body, expected = [401, 403, 404]) {
  const result = await request(method, route, token, body, expected);
  checks.push(`${label}:${result.status}`);
}

async function main() {
  if (dryRun) {
    process.stdout.write(`${JSON.stringify({ mode: 'dry-run', prefix: seedLabel, api: baseUrl, planned: { users: 6, workspaces: 2, projects: 3, boards: 3, atlasIssues: 20, sprints: 2 } }, null, 2)}\n`);
    return;
  }
  await fs.mkdir(localDir, { recursive: true });
  if (await fs.access(manifestPath).then(() => true, () => false)) {
    if (!verifyOnly) throw new Error(`Manifest already exists at ${manifestPath}; refusing duplicate seeding. Use --verify-only or a new isolated E2E database.`);
    const result = spawnSync(process.execPath, [path.join(__dirname, 'verify-realistic-jira.cjs')], { stdio: 'inherit', env: process.env });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exitCode = result.status ?? 1;
    return;
  }
  if (verifyOnly) throw new Error(`No seed manifest exists at ${manifestPath}.`);
  const existingCredentials = await fs.readFile(credentialsPath, 'utf8').then(JSON.parse, () => null);
  const password = process.env.E2E_JIRA_PASSWORD || existingCredentials?.password || randomBytes(24).toString('base64url');
  if (password.length < 16) throw new Error('E2E_JIRA_PASSWORD must be at least 16 characters.');
  if (process.env.APP_ENV && process.env.APP_ENV !== 'development') throw new Error('Realistic seed is restricted to APP_ENV=development.');
  if (process.env.DATABASE_NAME && !/(e2e|test)/i.test(process.env.DATABASE_NAME)) throw new Error('Refusing to seed a database without test/e2e in its name.');

  const credentials = existingCredentials ?? { prefix: seedLabel, password, users: people.map(({ key, email, username }) => ({ key, email, username })) };
  await fs.writeFile(credentialsPath, `${JSON.stringify(credentials, null, 2)}\n`, { mode: 0o600 });
  await fs.writeFile(outbox, '', { mode: 0o600 });

  const tokens = {};
  for (const person of people) {
    try {
      const userId = await createAccount(person, password);
      tokens[person.key] = (await login(person.email, password));
      generated.users[person.key].id = userId;
    } catch (error) {
      if (/Email is already registered|already registered/i.test(error.message) && existingCredentials) {
        tokens[person.key] = await login(person.email, credentials.password);
        const profile = await request('GET', '/auth/me', tokens[person.key].accessToken);
        generated.users[person.key] = { id: profile.data.userId, email: person.email, username: person.username, responsibility: person.responsibility };
      } else throw error;
    }
    await saveManifest();
  }

  const alice = tokens.alice.accessToken;
  const bob = tokens.bob.accessToken;
  const charlie = tokens.charlie.accessToken;
  const david = tokens.david.accessToken;
  const emma = tokens.emma.accessToken;
  const betaOwner = tokens.betaOwner.accessToken;
  const ids = Object.fromEntries(Object.entries(generated.users).map(([key, user]) => [key, user.id]));

  const workspaceA = await created(generated.workspaces, 'acme', (await request('POST', '/workspaces', alice, { name: `${seedLabel}_ACME_Software_Engineering` }, [201])).data);
  const workspaceB = await created(generated.workspaces, 'beta', (await request('POST', '/workspaces', betaOwner, { name: `${seedLabel}_BETA_Product_Studio` }, [201])).data);
  for (const [userId, role] of [[ids.bob, 'ADMIN'], [ids.charlie, 'MEMBER'], [ids.david, 'MEMBER'], [ids.emma, 'MEMBER']]) {
    await request('POST', `/workspaces/${workspaceA.id}/members`, alice, { userId, role }, [201]);
  }
  const workspaceARead = await request('GET', `/workspaces/${workspaceA.id}`, alice);
  if (workspaceARead.data.ownerId !== ids.alice) throw new Error('Workspace owner does not match the authenticated creator.');
  checks.push('workspace-owner+members');

  const projectSpecs = [
    { key: 'ATLAS', name: 'Atlas Platform', description: 'Enterprise SaaS project management platform.', workspaceId: workspaceA.id, token: alice },
    { key: 'MOBILE', name: 'Mobile Application', description: 'Cross-platform mobile application development.', workspaceId: workspaceA.id, token: alice },
    { key: 'ATLAS', name: 'Beta Product', description: 'Independent product development project.', workspaceId: workspaceB.id, token: betaOwner },
  ];
  const projects = {};
  for (const [index, spec] of projectSpecs.entries()) {
    const project = await request('POST', '/projects', spec.token, { workspaceId: spec.workspaceId, key: spec.key, name: `${seedLabel}_${spec.name}`, description: spec.description, leadId: spec.leadId, projectTypeKey: 'SOFTWARE', style: 'TEAM_MANAGED', templateKey: index === 1 ? 'KANBAN' : 'SCRUM', accessLevel: 'LIMITED', defaultAssignee: 'UNASSIGNED' }, [201]);
    projects[['atlas', 'mobile', 'beta'][index]] = await created(generated.projects, ['atlas', 'mobile', 'beta'][index], project.data);
    if (project.data.workspaceId !== spec.workspaceId) throw new Error(`Project ${spec.key} returned incorrect Workspace ownership.`);
  }
  await request('POST', `/projects/${projects.atlas.id}/members`, alice, { userId: ids.bob, role: 'ADMIN' }, [201]);
  for (const userId of [ids.charlie, ids.david, ids.emma]) await request('POST', `/projects/${projects.atlas.id}/members`, alice, { userId, role: 'DEVELOPER' }, [201]);
  await request('PATCH', `/projects/${projects.atlas.id}`, alice, { leadId: ids.emma }, [200]);
  await request('POST', `/projects/${projects.mobile.id}/members`, alice, { userId: ids.emma, role: 'DEVELOPER' }, [201]);
  await request('PATCH', `/projects/${projects.mobile.id}`, alice, { leadId: ids.emma }, [200]);
  const duplicate = await request('POST', '/projects', alice, { workspaceId: workspaceA.id, key: 'ATLAS', name: `${seedLabel}_Duplicate_Key`, projectTypeKey: 'SOFTWARE', style: 'TEAM_MANAGED', templateKey: 'SCRUM', accessLevel: 'LIMITED', defaultAssignee: 'UNASSIGNED' }, [400, 409]);
  checks.push(`same-workspace-key-conflict:${duplicate.status}`);

  const config = {};
  for (const [projectName, token] of [['atlas', alice], ['mobile', alice], ['beta', betaOwner]]) {
    config[projectName] = {
      types: (await request('GET', `/projects/${projects[projectName].id}/issue-types`, token)).data,
      statuses: (await request('GET', `/projects/${projects[projectName].id}/issue-statuses`, token)).data,
      priorities: (await request('GET', `/projects/${projects[projectName].id}/issue-priorities`, token)).data,
    };
  }
  for (const [name, category, index] of [['Epic','EPIC',0],['Story','STORY',1],['Task','TASK',2],['Bug','BUG',3],['Sub-task','SUBTASK',4]]) {
    generated.issueTypes[category] = config.atlas.types.find((item) => item.name === name)?.id ?? (await request('POST', `/projects/${projects.atlas.id}/issue-types`, alice, { name, category, position: index, isSubtask: category === 'SUBTASK' }, [201])).data.id;
  }
  const statusSpecs = [['To Do','TO_DO'],['In Progress','IN_PROGRESS'],['In Review','IN_PROGRESS'],['QA','IN_PROGRESS'],['Done','DONE']];
  const atlasStatuses = config.atlas.statuses;
  for (const [index, [name, category]] of statusSpecs.entries()) {
    const found = atlasStatuses.find((item) => item.name.toLowerCase() === name.toLowerCase());
    generated.statuses[name] = found?.id ?? (await request('POST', `/projects/${projects.atlas.id}/issue-statuses`, alice, { name, category, position: index, isInitial: index === 0, isFinal: name === 'Done' }, [201])).data.id;
  }
  for (const [index, [name, level]] of [['Highest',1],['High',2],['Medium',3],['Low',4],['Lowest',5]].entries()) {
    const found = config.atlas.priorities.find((item) => item.name.toLowerCase() === name.toLowerCase());
    generated.priorities[name] = found?.id ?? (await request('POST', `/projects/${projects.atlas.id}/issue-priorities`, alice, { name, level, position: index }, [201])).data.id;
  }
  await saveManifest();

  const boardSpecs = [
    { name: 'Atlas Scrum Board', project: 'atlas', type: 'SCRUM', token: alice, statusNames: statusSpecs.map(([name]) => name) },
    { name: 'Atlas Kanban Board', project: 'atlas', type: 'KANBAN', token: alice, statusNames: ['To Do','In Progress','In Review','QA','Done'] },
    { name: 'Mobile Development Board', project: 'mobile', type: 'KANBAN', token: alice, statusNames: ['To Do','In Progress','Done'] },
  ];
  const boards = {};
  for (const [index, spec] of boardSpecs.entries()) {
    const projectId = projects[spec.project].id;
    const board = (await request('POST', `/projects/${projectId}/boards`, spec.token, { name: `${seedLabel}_${spec.name}`, type: spec.type, isDefault: index === 0, description: `${spec.name} for ${seedLabel}` }, [201])).data;
    boards[['scrum','kanban','mobile'][index]] = await created(generated.boards, ['scrum','kanban','mobile'][index], board);
    let columns = (await request('GET', `/boards/${board.id}/columns`, spec.token)).data;
    for (const [position, name] of spec.statusNames.entries()) {
      const statusId = spec.project === 'atlas'
        ? generated.statuses[name]
        : config[spec.project].statuses.find((item) => item.name.toLowerCase() === name.toLowerCase())?.id;
      const columnName = spec.type === 'KANBAN' && index === 1 ? ['Backlog','Selected','In Progress','Review','Done'][position] : name;
      const existingColumn = columns.find((column) => column.statusId === statusId);
      if (existingColumn) {
        if (existingColumn.name !== columnName) await request('PATCH', `/boards/${board.id}/columns/${existingColumn.id}`, spec.token, { name: columnName }, [200]);
      } else {
        await request('POST', `/boards/${board.id}/columns`, spec.token, { name: columnName, statusId, position: columns.length }, [201]);
        columns = (await request('GET', `/boards/${board.id}/columns`, spec.token)).data;
      }
    }
    columns = (await request('GET', `/boards/${board.id}/columns`, spec.token)).data;
    const orderedColumnIds = spec.statusNames.map((name) => {
      const statusId = spec.project === 'atlas'
        ? generated.statuses[name]
        : config[spec.project].statuses.find((item) => item.name.toLowerCase() === name.toLowerCase())?.id;
      return columns.find((column) => column.statusId === statusId)?.id;
    }).filter(Boolean);
    if (orderedColumnIds.length !== spec.statusNames.length) throw new Error(`Board ${spec.name} is missing one or more columns.`);
    if (columns.length !== spec.statusNames.length) throw new Error(`Board ${spec.name} did not return all its columns.`);
    await request('PATCH', `/boards/${board.id}/columns/reorder`, spec.token, { ids: orderedColumnIds }, [200]);
    const filterStatusId = spec.project === 'atlas'
      ? generated.statuses.Done
      : config[spec.project].statuses.find((item) => item.category === 'DONE')?.id;
    const filter = (await request('POST', `/boards/${board.id}/filters`, spec.token, { name: `${seedLabel}_${spec.name}_Filter`, query: { match: 'ALL', conditions: [{ field: 'statusId', operator: 'NE', value: filterStatusId }] } }, [201])).data;
    await request('GET', `/boards/${board.id}/filters`, spec.token);
    generated.boardFilters[['scrum','kanban','mobile'][index]] = filter.id;
    await saveManifest();
  }

  const labelNames = ['backend','frontend','bug','security','performance','urgent','enhancement','documentation'];
  const labels = {};
  for (const name of labelNames) labels[name] = (await request('POST', `/projects/${projects.atlas.id}/labels`, alice, { name: `${seedLabel.toLowerCase()}-${name}`, color: '#2457D6' }, [201])).data;
  labels.betaTenant = (await request('POST', `/projects/${projects.beta.id}/labels`, betaOwner, { name: `${seedLabel.toLowerCase()}-beta-only`, color: '#5E4DB2' }, [201])).data;
  generated.labels = Object.fromEntries(Object.entries(labels).map(([name, value]) => [name, value.id]));

  const issueSpecs = [
    ['EPIC','Authentication and Identity','Establish secure account lifecycle and session handling.','Highest',null],
    ['STORY','Implement user registration','As a new user, I can register with verified email.','High','charlie'],
    ['STORY','Implement login and refresh token','As a user, I can keep a secure authenticated session.','High','charlie'],
    ['TASK','Implement password recovery','Create a safe reset flow with one-time tokens.','Medium','charlie'],
    ['STORY','Add email verification','Require verified email before account activation.','Medium','emma'],
    ['BUG','Fix expired session handling','Expired refresh sessions should return an authentication error.','Highest','david'],
    ['EPIC','Workspace Management','Provide secure Workspace setup, membership, and switching.','High',null],
    ['STORY','Create Workspace API','Persist owner membership when a Workspace is created.','High','charlie'],
    ['TASK','Implement Workspace membership management','Allow authorized Workspace admins to manage members.','Medium','bob'],
    ['STORY','Implement Workspace authorization','Enforce membership roles at every Workspace boundary.','Highest','charlie'],
    ['TASK','Add Workspace switching','Let users select among their accessible Workspaces.','Low','emma'],
    ['BUG','Fix cross-Workspace data leakage','A foreign tenant identity must not read child resources.','Highest','david'],
    ['EPIC','Issue Management','Deliver issue lifecycle, collaboration, and query capabilities.','High',null],
    ['STORY','Implement Issue creation','Create an Issue with validated project configuration.','High','charlie'],
    ['TASK','Implement Issue detail API','Return a consistent Issue view and linked metadata.','Medium','charlie'],
    ['STORY','Implement Issue transitions','Validate workflow transitions and persist target status.','High','bob'],
    ['SUBTASK','Implement Issue comments','Support author-aware comments on project issues.','Medium','charlie'],
    ['STORY','Add Issue filtering and pagination','Support stable server-side filtering and pagination.','Low','emma'],
    ['EPIC','Board and Sprint Management','Support planning and execution through Boards and Sprints.','High',null],
    ['STORY','Implement Sprint completion','Complete a Sprint and retain its lifecycle history.','Medium','david'],
  ];
  const statusCycle = ['To Do','In Progress','In Review','QA','Done'];
  const usersCycle = [ids.charlie, ids.david, ids.bob, ids.emma];
  const issues = [];
  for (const [index, [typeName, summary, description, priorityName, assigneeKey]] of issueSpecs.entries()) {
    const statusName = statusCycle[index % statusCycle.length];
    const response = await request('POST', `/projects/${projects.atlas.id}/issues`, alice, {
      summary: `${seedLabel} ${summary}`, description: `${description}\n\nSeeded for ${seedLabel}.`, issueTypeId: generated.issueTypes[typeName],
      statusId: generated.statuses[statusName], priorityId: generated.priorities[priorityName],
      assigneeId: assigneeKey ? ids[assigneeKey] : undefined, reporterId: usersCycle[index % usersCycle.length],
      parentIssueId: index === 16 ? issues[14].id : undefined,
      dueDate: new Date(Date.now() + (index + 7) * 86400000).toISOString().slice(0,10), storyPoints: index % 3 === 0 ? 5 : 3, estimateSeconds: (index + 1) * 1800,
    }, [201]);
    const issue = response.data;
    if (!issue.id || !issue.issueKey) throw new Error(`Issue ${summary} response did not provide real resource identifiers.`);
    issues.push(issue);
    generated.issues.push({ id: issue.id, key: issue.issueKey, summary: issue.summary, project: 'atlas' });
    const labelName = ['backend','frontend','bug','security','performance','urgent','enhancement','documentation'][index % 8];
    await request('POST', `/issues/${issue.id}/labels/${labels[labelName].id}`, alice, undefined, [200,201,204]);
    await saveManifest();
  }
  checks.push(`atlas-issues:${issues.length}`);

  const mobileIssue = (await request('POST', `/projects/${projects.mobile.id}/issues`, alice, { summary: `${seedLabel} Build mobile project foundation`, description: `Mobile project seed ${seedLabel}` }, [201])).data;
  generated.issues.push({ id: mobileIssue.id, key: mobileIssue.issueKey, summary: mobileIssue.summary, project: 'mobile' });
  await saveManifest();
  const betaIssue = (await request('POST', `/projects/${projects.beta.id}/issues`, betaOwner, { summary: `${seedLabel} Prepare independent beta release`, description: `Beta project seed ${seedLabel}` }, [201])).data;
  generated.issues.push({ id: betaIssue.id, key: betaIssue.issueKey, summary: betaIssue.summary, project: 'beta' });
  await saveManifest();
  await request('POST', `/issues/${issues[0].id}/labels/${labels.betaTenant.id}`, alice, undefined, [400]);
  checks.push('cross-workspace-label-rejected:400');

  const commentSpecs = [
    [issues[1], charlie, 'Implementation is underway; registration now validates normalized email addresses.'],
    [issues[4], emma, 'Acceptance criteria: verification must complete before an account becomes active.'],
    [issues[5], david, 'QA reproduced this with an expired refresh token; expected response is 401.'],
    [issues[8], bob, 'Technical review: ensure owner membership is created in the same transaction.'],
  ];
  for (const [issue, token, content] of commentSpecs) {
    const comment = (await request('POST', `/issues/${issue.id}/comments`, token, { content }, [201])).data;
    generated.comments.push(comment.id);
  }
  for (const [issue, token, hours, description] of [[issues[1],charlie,3,'Authentication implementation'],[issues[5],david,1,'QA regression testing'],[issues[8],bob,2,'Workspace architecture review'],[issues[17],emma,1,'Issue filtering requirements']]) {
    const userIndex = token === charlie ? ids.charlie : token === david ? ids.david : token === bob ? ids.bob : ids.emma;
    const memberToken = token;
    const worklog = (await request('POST', `/issues/${issue.id}/worklogs`, memberToken, { timeSpentSeconds: hours * 3600, startedAt: new Date().toISOString(), description }, [201])).data;
    generated.worklogs.push({ id: worklog.id, issueId: issue.id, authorId: userIndex });
  }
  const links = [[issues[1],issues[2],'RELATES_TO'],[issues[5],issues[9],'BLOCKS'],[issues[11],issues[12],'DUPLICATES']];
  for (const [source,target,linkType] of links) generated.issueLinks.push((await request('POST', `/issues/${source.id}/links`, alice, { targetIssueId: target.id, linkType }, [201])).data.id);
  await saveManifest();

  const now = new Date();
  const date = (offset) => new Date(now.getTime() + offset * 86400000).toISOString().slice(0,10);
  const sprintSpecs = [
    { key: 'foundation', name: 'Sprint 1 - Authentication and Workspace Foundation', start: -7, end: 7, group: [1,2,3,4,5,7], goal: 'Complete authentication and Workspace foundation.' },
    { key: 'issueBoard', name: 'Sprint 2 - Issue and Board Management', start: 8, end: 22, group: [12,13,14,15,16,17], goal: 'Deliver core issue and board workflow.' },
  ];
  for (const spec of sprintSpecs) {
    const sprint = (await request('POST', `/boards/${boards.scrum.id}/sprints`, alice, { name: `${seedLabel}_${spec.name}`, goal: spec.goal, startDate: date(spec.start), endDate: date(spec.end) }, [201])).data;
    generated.sprints[spec.key] = sprint.id;
    const sprintIssues = spec.group.map((index) => issues[index]);
    for (const issue of sprintIssues) await request('POST', `/sprints/${sprint.id}/issues`, alice, { issueId: issue.id }, [201]);
    await request('PATCH', `/sprints/${sprint.id}/issues/reorder`, alice, { issueIds: sprintIssues.slice().reverse().map((issue) => issue.id) }, [200]);
    await request('POST', `/sprints/${sprint.id}/start`, alice, undefined, [200,201,204]);
    for (const issue of sprintIssues.filter((item, index) => index < 2)) await request('POST', `/issues/${issue.id}/transition`, alice, { statusId: generated.statuses.Done }, [200,201]);
    await request('POST', `/sprints/${sprint.id}/complete`, alice, undefined, [200,201,204]);
    await request('GET', `/sprints/${sprint.id}`, alice);
    await saveManifest();
  }

  await request('GET', `/projects/${projects.atlas.id}/issues?offset=0&limit=100&sort=issueNumber&direction=ASC`, alice);
  await request('GET', `/issues/${issues[0].id}`, alice);
  await denied('unauthenticated-project', 'GET', `/projects/${projects.atlas.id}`, undefined, undefined, [401]);
  await denied('beta-cannot-read-atlas', 'GET', `/projects/${projects.atlas.id}`, betaOwner);
  await denied('beta-cannot-read-atlas-issue', 'GET', `/issues/${issues[0].id}`, betaOwner);
  await denied('beta-cannot-read-atlas-board', 'GET', `/boards/${boards.scrum.id}`, betaOwner);
  await denied('beta-cannot-update-atlas-board', 'PATCH', `/boards/${boards.scrum.id}`, betaOwner, { description: 'unauthorized' });
  await denied('beta-cannot-read-atlas-sprint', 'GET', `/sprints/${generated.sprints.foundation}`, betaOwner);
  await denied('beta-cannot-read-atlas-comment', 'GET', `/issues/${issues[1].id}/comments`, betaOwner);
  await denied('beta-cannot-update-atlas-comment', 'PATCH', `/issues/${issues[1].id}/comments/${generated.comments[0]}`, betaOwner, { content: 'unauthorized edit' });
  await denied('beta-cannot-update-atlas-worklog', 'PATCH', `/worklogs/${generated.worklogs[0].id}`, betaOwner, { description: 'unauthorized edit' });
  await denied('beta-cannot-delete-atlas-link', 'DELETE', `/issues/${issues[1].id}/links/${generated.issueLinks[0]}`, betaOwner);
  await denied('beta-cannot-add-beta-issue-to-atlas-sprint', 'POST', `/sprints/${generated.sprints.foundation}/issues`, betaOwner, { issueId: betaIssue.id });
  await denied('project-developer-cannot-update-project', 'PATCH', `/projects/${projects.atlas.id}`, charlie, { description: 'unauthorized' });
  await denied('workspace-member-cannot-archive', 'POST', `/workspaces/${workspaceA.id}/archive`, charlie);
  await denied('beta-cannot-read-acme-workspace', 'GET', `/workspaces/${workspaceA.id}`, betaOwner);
  checks.push('positive-authenticated-read:alice');

  const refreshed = await request('POST', '/auth/refresh', undefined, { refreshToken: tokens.betaOwner.refreshToken }, [200]);
  await request('POST', '/auth/logout', refreshed.data.accessToken, undefined, [204]);
  await denied('logout-revokes-access', 'GET', `/workspaces/${workspaceB.id}`, refreshed.data.accessToken, undefined, [401,403]);
  checks.push('authentication-refresh-logout');

  generated.checks = checks;
  await saveManifest();
  await fs.writeFile(outbox, '', { mode: 0o600 });
  const summary = { prefix: seedLabel, database: process.env.DATABASE_NAME, manifest: manifestPath, credentialFile: credentialsPath, counts: { users: Object.keys(generated.users).length, workspaces: Object.keys(generated.workspaces).length, projects: Object.keys(generated.projects).length, boards: ['scrum','kanban','mobile'].filter((key) => generated.boards[key]).length, atlasIssues: issues.length, totalIssues: generated.issues.length, comments: generated.comments.length, labels: Object.keys(generated.labels).length, worklogs: generated.worklogs.length, issueLinks: generated.issueLinks.length, sprints: Object.keys(generated.sprints).length }, checks };
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`);
  process.exitCode = 1;
});
