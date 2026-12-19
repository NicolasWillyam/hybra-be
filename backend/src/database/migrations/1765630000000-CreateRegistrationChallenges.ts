import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableCheck,
} from 'typeorm';

export class CreateRegistrationChallenges1765630000000 implements MigrationInterface {
  name = 'CreateRegistrationChallenges1765630000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'registration_challenges',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'otp_hash',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'expires_at',
            type: 'timestamptz',
            isNullable: false,
          },
          {
            name: 'attempts',
            type: 'integer',
            default: 0,
            isNullable: false,
          },
          {
            name: 'last_sent_at',
            type: 'timestamptz',
            isNullable: false,
          },
          {
            name: 'verified_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'ticket_hash',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'ticket_expires_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'consumed_at',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
        checks: [
          new TableCheck({
            name: 'CHK_registration_challenges_attempts',
            expression: '"attempts" >= 0',
          }),
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'registration_challenges',
      new TableIndex({
        name: 'UQ_registration_challenges_email',
        columnNames: ['email'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'registration_challenges',
      new TableIndex({
        name: 'UQ_registration_challenges_ticket_hash',
        columnNames: ['ticket_hash'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'registration_challenges',
      new TableIndex({
        name: 'IDX_registration_challenges_expires_at',
        columnNames: ['expires_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('registration_challenges', true);
  }
}
