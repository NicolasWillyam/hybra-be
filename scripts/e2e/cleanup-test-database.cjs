require('dotenv').config({ quiet: true });

const { Client } = require('pg');
const database = process.env.DATABASE_NAME ?? '';

if (!/^jira_e2e_[a-zA-Z0-9_-]{8,60}$/.test(database)) {
  throw new Error('Refusing cleanup unless DATABASE_NAME uses the jira_e2e_ prefix.');
}
if (process.env.E2E_CLEANUP_CONFIRM !== 'DROP') {
  throw new Error('Set E2E_CLEANUP_CONFIRM=DROP to remove the isolated E2E database.');
}

function options(name) {
  return {
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: name,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

async function main() {
  const target = new Client(options(database));
  await target.connect();
  try {
    const proof = await target.query(`
      SELECT
        (SELECT count(*) FROM users WHERE email NOT LIKE 'e2e-%@workspace.test')::int AS non_e2e_users,
        (SELECT count(*) FROM workspaces WHERE name NOT LIKE 'E2E_WS_%')::int AS non_e2e_workspaces,
        (SELECT count(*) FROM projects WHERE name NOT LIKE 'E2E Project %')::int AS non_e2e_projects,
        to_regclass('public.migrations') IS NOT NULL AS has_migrations
    `);
    const state = proof.rows[0];
    if (!state.has_migrations || state.non_e2e_users || state.non_e2e_workspaces || state.non_e2e_projects) {
      throw new Error('Database contains records outside the E2E namespace; refusing to drop it.');
    }
  } finally {
    await target.end();
  }

  const admin = new Client(options('postgres'));
  await admin.connect();
  try {
    await admin.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [database]);
    await admin.query(`DROP DATABASE "${database}"`);
  } finally {
    await admin.end();
  }
  process.stdout.write(`Dropped isolated E2E database ${database}.\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
