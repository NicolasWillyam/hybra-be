import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('login_attempts')
@Index('idx_login_attempts_email_created_at', ['email', 'createdAt'])
@Index('idx_login_attempts_ip_created_at', ['ipAddress', 'createdAt'])
@Index('idx_login_attempts_user_id_created_at', ['userId', 'createdAt'])
export class LoginAttemptOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'user_id',
    type: 'uuid',
    nullable: true,
  })
  userId: string | null;

  @Column({
    type: 'varchar',
    length: 320,
  })
  email: string;

  @Column({
    name: 'ip_address',
    type: 'inet',
    nullable: true,
  })
  ipAddress: string | null;

  @Column({
    name: 'user_agent',
    type: 'text',
    nullable: true,
  })
  userAgent: string | null;

  @Column({
    type: 'varchar',
    length: 32,
  })
  result: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt: Date;
}
