import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVerificationTokens1793331290769 implements MigrationInterface {
  name = 'CreateVerificationTokens1793331290769';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "verification_tokens" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "token_hash" varchar(64) NOT NULL,
        "type" varchar(32) NOT NULL,
        "expires_at" TIMESTAMPTZ NOT NULL,
        "consumed_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_verification_tokens_id"
          PRIMARY KEY ("id"),
        CONSTRAINT "FK_verification_tokens_user"
          FOREIGN KEY ("user_id")
          REFERENCES "users"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_verification_tokens_hash"
      ON "verification_tokens" ("token_hash")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_verification_tokens_user_type"
      ON "verification_tokens" ("user_id", "type")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_verification_tokens_expires_at"
      ON "verification_tokens" ("expires_at")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE "verification_tokens"
    `);
  }
}
