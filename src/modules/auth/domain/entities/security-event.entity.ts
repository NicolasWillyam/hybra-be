import { SecurityEventType } from '../enums/security-event-type.enum';

export interface CreateSecurityEventProps {
  id: string;
  userId?: string | null;
  type: SecurityEventType;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt?: Date;
}

export class SecurityEvent {
  private constructor(
    private readonly id: string,
    private readonly userId: string | null,
    private readonly type: SecurityEventType,
    private readonly metadata: Record<string, unknown> | null,
    private readonly ipAddress: string | null,
    private readonly userAgent: string | null,
    private readonly createdAt: Date,
  ) {}

  static create(props: CreateSecurityEventProps): SecurityEvent {
    return new SecurityEvent(
      props.id,
      props.userId ?? null,
      props.type,
      props.metadata ?? null,
      props.ipAddress ?? null,
      props.userAgent ?? null,
      props.createdAt ?? new Date(),
    );
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string | null {
    return this.userId;
  }

  getType(): SecurityEventType {
    return this.type;
  }

  getMetadata(): Record<string, unknown> | null {
    return this.metadata;
  }

  getIpAddress(): string | null {
    return this.ipAddress;
  }

  getUserAgent(): string | null {
    return this.userAgent;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }
}
