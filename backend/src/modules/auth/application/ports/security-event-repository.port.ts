import { SecurityEvent } from '../../domain/entities/security-event.entity';

export const SECURITY_EVENT_REPOSITORY = Symbol('SECURITY_EVENT_REPOSITORY');

export interface SecurityEventRepository {
  save(event: SecurityEvent): Promise<SecurityEvent>;

  findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{
    items: SecurityEvent[];
    total: number;
  }>;
}
