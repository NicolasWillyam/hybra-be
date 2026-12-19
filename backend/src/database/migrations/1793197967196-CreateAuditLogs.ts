import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditLogs1793197967196 implements MigrationInterface {
  name = 'CreateAuditLogs1793197967196';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE audit_logs (
        id uuid PRIMARY KEY,
        actor_user_id uuid NULL,
        action varchar(100) NOT NULL,
        resource_type varchar(100) NOT NULL,
        resource_id uuid NULL,
        metadata jsonb NULL,
        ip_address inet NULL,
        user_agent text NULL,
        created_at timestamptz NOT NULL DEFAULT now(),

        CONSTRAINT fk_audit_logs_actor_user
          FOREIGN KEY (actor_user_id)
          REFERENCES users(id)
          ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE INDEX idx_audit_logs_actor_user_id
      ON audit_logs(actor_user_id)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_audit_logs_action
      ON audit_logs(action)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_audit_logs_resource
      ON audit_logs(resource_type, resource_id)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_audit_logs_created_at
      ON audit_logs(created_at)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE audit_logs
    `);
  }
}
