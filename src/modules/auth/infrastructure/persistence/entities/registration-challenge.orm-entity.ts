import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('registration_challenges')
@Index('UQ_registration_challenges_email', ['email'], {
  unique: true,
})
@Index('UQ_registration_challenges_ticket_hash', ['ticketHash'], {
  unique: true,
})
export class RegistrationChallengeOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 254,
  })
  email: string;

  @Column({
    name: 'otp_hash',
    type: 'varchar',
    length: 64,
  })
  otpHash: string;

  @Column({
    name: 'expires_at',
    type: 'timestamptz',
  })
  expiresAt: Date;

  @Column({
    type: 'integer',
    default: 0,
  })
  attempts: number;

  @Column({
    name: 'last_sent_at',
    type: 'timestamptz',
  })
  lastSentAt: Date;

  @Column({
    name: 'verified_at',
    type: 'timestamptz',
    nullable: true,
  })
  verifiedAt: Date | null;

  @Column({
    name: 'ticket_hash',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  ticketHash: string | null;

  @Column({
    name: 'ticket_expires_at',
    type: 'timestamptz',
    nullable: true,
  })
  ticketExpiresAt: Date | null;

  @Column({
    name: 'consumed_at',
    type: 'timestamptz',
    nullable: true,
  })
  consumedAt: Date | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
  })
  updatedAt: Date;
}
