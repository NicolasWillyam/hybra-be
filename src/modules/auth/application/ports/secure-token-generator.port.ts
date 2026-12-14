export const SECURE_TOKEN_GENERATOR = Symbol('SECURE_TOKEN_GENERATOR');

export interface SecureTokenGenerator {
  generate(): string;
  hash(token: string): string;
}
