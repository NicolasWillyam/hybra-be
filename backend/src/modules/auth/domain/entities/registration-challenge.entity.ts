export interface RegistrationChallengeProps {
  id: string;
  email: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  lastSentAt: Date;
  verifiedAt: Date | null;
  ticketHash: string | null;
  ticketExpiresAt: Date | null;
  consumedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RegistrationChallenge {
  private constructor(private readonly props: RegistrationChallengeProps) {}

  static create(props: RegistrationChallengeProps): RegistrationChallenge {
    return new RegistrationChallenge(props);
  }

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get otpHash(): string {
    return this.props.otpHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get attempts(): number {
    return this.props.attempts;
  }

  get lastSentAt(): Date {
    return this.props.lastSentAt;
  }

  get verifiedAt(): Date | null {
    return this.props.verifiedAt;
  }

  get ticketHash(): string | null {
    return this.props.ticketHash;
  }

  get ticketExpiresAt(): Date | null {
    return this.props.ticketExpiresAt;
  }

  get consumedAt(): Date | null {
    return this.props.consumedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  isExpired(now: Date): boolean {
    return this.props.expiresAt.getTime() <= now.getTime();
  }

  isLocked(maxAttempts: number): boolean {
    return this.props.attempts >= maxAttempts;
  }

  isVerified(): boolean {
    return this.props.verifiedAt !== null;
  }

  isConsumed(): boolean {
    return this.props.consumedAt !== null;
  }

  isTicketExpired(now: Date): boolean {
    return (
      !this.props.ticketExpiresAt ||
      this.props.ticketExpiresAt.getTime() <= now.getTime()
    );
  }

  canResend(now: Date, cooldownSeconds: number): boolean {
    return (
      now.getTime() - this.props.lastSentAt.getTime() >= cooldownSeconds * 1000
    );
  }

  incrementAttempts(now: Date): void {
    this.props.attempts += 1;
    this.props.updatedAt = now;
  }

  markVerified(ticketHash: string, now: Date, ticketTtlSeconds: number): void {
    this.props.verifiedAt = now;
    this.props.ticketHash = ticketHash;
    this.props.ticketExpiresAt = new Date(
      now.getTime() + ticketTtlSeconds * 1000,
    );
    this.props.updatedAt = now;
  }

  consume(now: Date): void {
    this.props.consumedAt = now;
    this.props.updatedAt = now;
  }

  replaceOtp(otpHash: string, now: Date, otpTtlSeconds: number): void {
    this.props.otpHash = otpHash;
    this.props.expiresAt = new Date(now.getTime() + otpTtlSeconds * 1000);
    this.props.attempts = 0;
    this.props.lastSentAt = now;
    this.props.verifiedAt = null;
    this.props.ticketHash = null;
    this.props.ticketExpiresAt = null;
    this.props.consumedAt = null;
    this.props.updatedAt = now;
  }
}
