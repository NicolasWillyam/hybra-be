import { ApiKeyStatus } from '../enums/api-key-status.enum';

export interface CreateApiKeyProps {
  id: string;
  userId: string;
  name: string;
  keyPrefix: string;
  keyHash: string;
  scopes: string[];
  expiresAt?: Date | null;
  createdAt?: Date;
}

export class ApiKey {
  private constructor(
    private readonly id: string,
    private readonly userId: string,
    private readonly name: string,
    private readonly keyPrefix: string,
    private readonly keyHash: string,
    private readonly scopes: string[],
    private readonly expiresAt: Date | null,
    private readonly createdAt: Date,
    private lastUsedAt: Date | null,
    private revokedAt: Date | null,
  ) {}

  static create(props: CreateApiKeyProps): ApiKey {
    return new ApiKey(
      props.id,
      props.userId,
      props.name,
      props.keyPrefix,
      props.keyHash,
      [...props.scopes],
      props.expiresAt ?? null,
      props.createdAt ?? new Date(),
      null,
      null,
    );
  }

  static reconstitute(props: {
    id: string;
    userId: string;
    name: string;
    keyPrefix: string;
    keyHash: string;
    scopes: string[];
    expiresAt: Date | null;
    createdAt: Date;
    lastUsedAt: Date | null;
    revokedAt: Date | null;
  }): ApiKey {
    return new ApiKey(
      props.id,
      props.userId,
      props.name,
      props.keyPrefix,
      props.keyHash,
      [...props.scopes],
      props.expiresAt,
      props.createdAt,
      props.lastUsedAt,
      props.revokedAt,
    );
  }

  revoke(): void {
    if (this.revokedAt) {
      return;
    }

    this.revokedAt = new Date();
  }

  markUsed(at: Date = new Date()): void {
    this.lastUsedAt = at;
  }

  isExpired(now: Date = new Date()): boolean {
    return this.expiresAt !== null && this.expiresAt <= now;
  }

  isRevoked(): boolean {
    return this.revokedAt !== null;
  }

  isActive(now: Date = new Date()): boolean {
    return !this.isRevoked() && !this.isExpired(now);
  }

  hasScope(permissionCode: string): boolean {
    return this.scopes.includes(permissionCode);
  }

  getStatus(now: Date = new Date()): ApiKeyStatus {
    if (this.isRevoked()) {
      return ApiKeyStatus.REVOKED;
    }

    if (this.isExpired(now)) {
      return ApiKeyStatus.EXPIRED;
    }

    return ApiKeyStatus.ACTIVE;
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string {
    return this.userId;
  }

  getName(): string {
    return this.name;
  }

  getKeyPrefix(): string {
    return this.keyPrefix;
  }

  getKeyHash(): string {
    return this.keyHash;
  }

  getScopes(): string[] {
    return [...this.scopes];
  }

  getExpiresAt(): Date | null {
    return this.expiresAt;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getLastUsedAt(): Date | null {
    return this.lastUsedAt;
  }

  getRevokedAt(): Date | null {
    return this.revokedAt;
  }
}
