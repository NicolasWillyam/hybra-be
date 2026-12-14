export const OTP_HASHER = Symbol('OTP_HASHER');

export interface OtpHasher {
  hash(value: string): string;
  verify(value: string, hashedValue: string): boolean;
}
