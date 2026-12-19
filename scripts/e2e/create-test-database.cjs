require('dotenv').config({ quiet: true });

const { randomBytes } = require('node:crypto');
const { Client } = require('pg');
const database = process.env.E2E_DATABASE_NAME ?? `jira_e2e_${new Date().toISOString().slice(0, 10).replaceAll('-', '')}_${randomBytes(3).toString('hex')}`;

if (!/^jira_e2e_[a-zA-Z0-9_-]{8,60}$/.test(database)) {
  throw new Error('E2E_DATABASE_NAME must use the jira_e2e_ prefix and contain only safe identifier characters.');
}

async function main() {
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: 'postgres',
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });
  await client.connect();
  try {
    const existing = await client.query('SELECT 1 FROM pg_database WHERE datname=$1', [database]);
    if (existing.rowCount) throw new Error('Refusing to reuse an existing E2E database.');
    await client.query(`CREATE DATABASE "${database}"`);
    process.stdout.write(`${database}\n`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
