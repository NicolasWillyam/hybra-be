import { LoginAttemptResult } from '../enums/login-attempt-result.enum';

export interface CreateLoginAttemptProps {
  id: string;
  userId?: string | null;
  email: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  result: LoginAttemptResult;
  createdAt?: Date;
}

export class LoginAttempt {
  private constructor(
    private readonly id: string,
    private readonly userId: string | null,
    private readonly email: string,
    private readonly ipAddress: string | null,
    private readonly userAgent: string | null,
    private readonly result: LoginAttemptResult,
    private readonly createdAt: Date,
  ) {}

  static create(props: CreateLoginAttemptProps): LoginAttempt {
    return new LoginAttempt(
      props.id,
      props.userId ?? null,
      props.email,
      props.ipAddress ?? null,
      props.userAgent ?? null,
      props.result,
      props.createdAt ?? new Date(),
    );
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string | null {
    return this.userId;
  }

  getEmail(): string {
    return this.email;
  }

  getIpAddress(): string | null {
    return this.ipAddress;
  }

  getUserAgent(): string | null {
    return this.userAgent;
  }

  getResult(): LoginAttemptResult {
    return this.result;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }
}
