export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER');

export interface EmailProvider {
  sendVerificationEmail(input: { email: string; token: string }): Promise<void>;

  sendPasswordResetEmail(input: {
    email: string;
    token: string;
  }): Promise<void>;

  sendRegistrationOtp(email: string, otp: string): Promise<void>;
}
