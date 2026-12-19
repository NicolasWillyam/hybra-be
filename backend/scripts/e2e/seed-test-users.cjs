require('dotenv').config({ quiet: true });

const argon2 = require('argon2');
const { randomUUID } = require('node:crypto');
const { Client } = require('pg');

async function main() {
  const database = process.env.DATABASE_NAME ?? '';
  const runId = process.env.E2E_RUN_ID ?? '';
  const password = process.env.E2E_TEST_PASSWORD;

  if (!/(e2e|test)/i.test(database)) {
    throw new Error('Refusing to seed users unless DATABASE_NAME includes test or e2e.');
  }
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(runId)) {
    throw new Error('Set E2E_RUN_ID to a 3–40 character alphanumeric test label.');
  }
  if (!password || password.length < 12) {
    throw new Error('Set E2E_TEST_PASSWORD to a one-off password of at least 12 characters.');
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
    const roles = await client.query(
      "SELECT id, code FROM roles WHERE code IN ('user', 'admin')",
    );
    const roleIds = new Map(roles.rows.map((role) => [role.code, role.id]));
    if (!roleIds.has('user') || !roleIds.has('admin')) {
      throw new Error('Authorization seeds are missing user/admin roles. Run npm run seed first.');
    }

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const users = {};
    await client.query('BEGIN');
    for (const letter of ['a', 'b', 'c', 'd']) {
      const email = `e2e-${runId}-${letter}@workspace.test`;
      const username = `e2e_${runId}_${letter}`.slice(0, 100);
      const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
      const id = existing.rows[0]?.id ?? randomUUID();
      await client.query(
        `INSERT INTO users(id,email,username,password_hash,status,email_verified,email_verified_at)
         VALUES($1,$2,$3,$4,'active',true,now())
         ON CONFLICT(email) DO UPDATE SET username=EXCLUDED.username,password_hash=EXCLUDED.password_hash,
         status='active',email_verified=true,email_verified_at=COALESCE(users.email_verified_at,now())`,
        [id, email, username, passwordHash],
      );
      const user = await client.query('SELECT id FROM users WHERE email = $1', [email]);
      users[letter] = { email, id: user.rows[0].id };
      await client.query(
        'INSERT INTO user_roles(user_id,role_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
        [users[letter].id, roleIds.get('user')],
      );
    }
    await client.query(
      'INSERT INTO user_roles(user_id,role_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
      [users.a.id, roleIds.get('admin')],
    );
    await client.query('COMMIT');
    process.stdout.write(`${JSON.stringify(users)}\n`);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
