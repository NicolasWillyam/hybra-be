export interface CreateAuditLogProps {
  id: string;
  actorUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt?: Date;
}

export class AuditLog {
  private constructor(
    private readonly id: string,
    private readonly actorUserId: string | null,
    private readonly action: string,
    private readonly resourceType: string,
    private readonly resourceId: string | null,
    private readonly metadata: Record<string, unknown> | null,
    private readonly ipAddress: string | null,
    private readonly userAgent: string | null,
    private readonly createdAt: Date,
  ) {}

  static create(props: CreateAuditLogProps): AuditLog {
    if (!props.action.trim()) {
      throw new Error('Audit action cannot be empty');
    }

    if (!props.resourceType.trim()) {
      throw new Error('Audit resource type cannot be empty');
    }

    return new AuditLog(
      props.id,
      props.actorUserId ?? null,
      props.action.trim(),
      props.resourceType.trim(),
      props.resourceId ?? null,
      props.metadata ?? null,
      props.ipAddress ?? null,
      props.userAgent ?? null,
      props.createdAt ?? new Date(),
    );
  }

  getId(): string {
    return this.id;
  }

  getActorUserId(): string | null {
    return this.actorUserId;
  }

  getAction(): string {
    return this.action;
  }

  getResourceType(): string {
    return this.resourceType;
  }

  getResourceId(): string | null {
    return this.resourceId;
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
