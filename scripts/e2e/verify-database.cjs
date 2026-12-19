require('dotenv').config({ quiet: true });

const { Client } = require('pg');

async function main() {
  const database = process.env.DATABASE_NAME ?? '';
  const runId = process.env.E2E_RUN_ID ?? '';
  if (!/(e2e|test)/i.test(database)) {
    throw new Error('Refusing to inspect a database without test/e2e in its name.');
  }
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(runId)) {
    throw new Error('Set E2E_RUN_ID to the fixture run label.');
  }
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });
  await client.connect();
  try {
    const result = await client.query(
      `SELECT w.id AS workspace_id,w.name AS workspace_name,w.owner_id,wm.role AS owner_role,
              p.id AS project_id,p.key AS project_key,b.id AS board_id,
              i.id AS issue_id,i.issue_key,s.id AS sprint_id,s.state AS sprint_state,
              s.started_at,s.completed_at
       FROM workspaces w
       JOIN workspace_members wm ON wm.workspace_id=w.id AND wm.user_id=w.owner_id
       JOIN projects p ON p.workspace_id=w.id
       LEFT JOIN boards b ON b.project_id=p.id
       LEFT JOIN issues i ON i.project_id=p.id
       LEFT JOIN sprints s ON s.project_id=p.id AND s.board_id=b.id
       WHERE w.name LIKE $1
       ORDER BY w.name,p.key,i.issue_key,s.created_at`,
      [`E2E_WS_%_${runId}%`],
    );
    if (result.rowCount === 0) throw new Error(`No linked E2E rows found for run ${runId}.`);
    const integrity = await client.query(
      `SELECT
         (SELECT count(*) FROM workspace_members wm JOIN workspaces w ON w.id=wm.workspace_id
          WHERE w.name IN ($1,$2) AND wm.role='OWNER')::int AS owner_memberships,
         (SELECT count(*) FROM projects p JOIN workspaces w ON w.id=p.workspace_id
          WHERE w.name=$1) >= 1 AS project_workspace_linked,
         (SELECT count(*) FROM boards b JOIN projects p ON p.id=b.project_id
          WHERE p.name=$3) >= 1 AS board_project_linked,
         (SELECT count(*) FROM board_columns bc JOIN boards b ON b.id=bc.board_id
          JOIN projects p ON p.id=b.project_id WHERE p.name=$3) >= 3 AS board_columns_linked,
         (SELECT count(*) FROM board_filters bf JOIN boards b ON b.id=bf.board_id
          JOIN projects p ON p.id=b.project_id WHERE p.name=$3) >= 1 AS board_filter_linked,
         (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id
          WHERE p.name=$3 AND i.summary LIKE $4) >= 2 AS issues_linked,
         (SELECT count(*) FROM issue_comments c JOIN issues i ON i.id=c.issue_id
          JOIN projects p ON p.id=i.project_id WHERE p.name=$3 AND i.summary LIKE $4
          AND c.author_id IS NOT NULL) >= 1 AS comments_linked,
         (SELECT count(*) FROM issue_worklogs wl JOIN issues i ON i.id=wl.issue_id
          JOIN projects p ON p.id=i.project_id WHERE p.name=$3 AND i.summary LIKE $4
          AND wl.user_id IS NOT NULL) >= 1 AS worklogs_linked,
         (SELECT count(*) FROM issue_label_assignments la JOIN issues i ON i.id=la.issue_id
          JOIN projects p ON p.id=i.project_id WHERE p.name=$3 AND i.summary LIKE $4) >= 1 AS labels_linked,
         (SELECT count(*) FROM issue_links l JOIN projects p ON p.id=l.project_id
          WHERE p.name=$3) >= 1 AS issue_links_linked,
         (SELECT count(*) FROM sprint_issues si JOIN sprints s ON s.id=si.sprint_id
          JOIN projects p ON p.id=s.project_id WHERE p.name=$3) >= 2 AS sprint_issues_linked,
         (SELECT count(*) FROM sprints s JOIN projects p ON p.id=s.project_id
          WHERE p.name=$3 AND s.name LIKE $5 AND s.state='CLOSED'
          AND s.started_at IS NOT NULL AND s.completed_at IS NOT NULL) >= 1 AS sprint_timestamps_persisted,
         (SELECT count(*) FROM workspaces WHERE name=$1 AND status='ARCHIVED') >= 1 AS workspace_archive_persisted,
         (SELECT count(*) FROM projects WHERE name=$3 AND status='ACTIVE') >= 1 AS project_restore_persisted,
         (SELECT count(*) FROM issues i JOIN projects p ON p.id=i.project_id
          WHERE p.name IN ($3,$6) AND i.issue_key='DEMO-1') >= 2 AS issue_keys_workspace_scoped,
         (SELECT count(*) FROM projects p
          JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=p.lead_id
          JOIN workspace_members wm ON wm.workspace_id=p.workspace_id AND wm.user_id=p.lead_id
          WHERE p.name=$3) >= 1 AS project_lead_membership_valid`,
      [
        `E2E_WS_A_${runId}_Updated`,
        `E2E_WS_B_${runId}`,
        `E2E Project Atlas ${runId}`,
        `E2E_${runId}_ISSUE_%`,
        `E2E Sprint ${runId}`,
        `E2E Project Nexus ${runId}`,
      ],
    );
    const check = integrity.rows[0];
    const failed = Object.entries(check).filter(([, value]) => value !== true && value !== 2);
    if (failed.length > 0) {
      throw new Error(`Database relationship checks failed: ${failed.map(([name]) => name).join(', ')}`);
    }
    process.stdout.write(`${JSON.stringify({ rows: result.rows, integrity: check }, null, 2)}\n`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
