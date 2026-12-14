import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLoginAttempts1793348720153 implements MigrationInterface {
  name = 'CreateLoginAttempts1793348720153';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "login_attempts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid,
        "email" varchar(320) NOT NULL,
        "ip_address" inet,
        "user_agent" text,
        "result" varchar(32) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),

        CONSTRAINT "PK_login_attempts_id"
          PRIMARY KEY ("id"),

        CONSTRAINT "FK_login_attempts_user"
          FOREIGN KEY ("user_id")
          REFERENCES "users"("id")
          ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_login_attempts_email_created_at"
      ON "login_attempts" ("email", "created_at")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_login_attempts_ip_created_at"
      ON "login_attempts" ("ip_address", "created_at")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_login_attempts_user_id_created_at"
      ON "login_attempts" ("user_id", "created_at")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE "login_attempts"
    `);
  }
}
