import { VerificationTokenType } from '../enums/verification-token-type.enum';

export interface CreateVerificationTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  type: VerificationTokenType;
  expiresAt: Date;
  consumedAt?: Date | null;
  createdAt?: Date;
}

export class VerificationToken {
  private constructor(
    private readonly id: string,
    private readonly userId: string,
    private readonly tokenHash: string,
    private readonly type: VerificationTokenType,
    private readonly expiresAt: Date,
    private consumedAt: Date | null,
    private readonly createdAt: Date,
  ) {}

  static create(props: CreateVerificationTokenProps): VerificationToken {
    return new VerificationToken(
      props.id,
      props.userId,
      props.tokenHash,
      props.type,
      props.expiresAt,
      props.consumedAt ?? null,
      props.createdAt ?? new Date(),
    );
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string {
    return this.userId;
  }

  getTokenHash(): string {
    return this.tokenHash;
  }

  getType(): VerificationTokenType {
    return this.type;
  }

  getExpiresAt(): Date {
    return this.expiresAt;
  }

  getConsumedAt(): Date | null {
    return this.consumedAt;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  isExpired(now = new Date()): boolean {
    return this.expiresAt.getTime() <= now.getTime();
  }

  isConsumed(): boolean {
    return this.consumedAt !== null;
  }

  isUsable(now = new Date()): boolean {
    return !this.isConsumed() && !this.isExpired(now);
  }

  consume(): void {
    if (!this.isUsable()) {
      throw new Error('Verification token is not usable');
    }

    this.consumedAt = new Date();
  }
}
