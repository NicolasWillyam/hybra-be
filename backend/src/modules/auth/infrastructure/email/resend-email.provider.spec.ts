import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { ResendEmailProvider } from './resend-email.provider';

describe('ResendEmailProvider local E2E outbox', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'hybra-email-outbox-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('writes password-reset messages to the private development outbox', async () => {
    const outboxPath = join(directory, 'mail-outbox.jsonl');
    const values: Record<string, string> = {
      APP_ENV: 'development',
      E2E_LOCAL_EMAIL_OUTBOX: outboxPath,
    };
    const config = {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
    const provider = new ResendEmailProvider(config);

    await provider.sendPasswordResetEmail({
      email: 'person@example.com',
      token: 'one-time-reset-token',
    });

    const [line] = (await readFile(outboxPath, 'utf8')).trim().split('\n');
    expect(JSON.parse(line)).toEqual(
      expect.objectContaining({
        type: 'password-reset',
        email: 'person@example.com',
        token: 'one-time-reset-token',
        resetUrl:
          '/reset-password?token=one-time-reset-token',
      }),
    );
  });
});
