export type AuthenticationType = 'jwt' | 'api_key';

export interface AuthenticatedUser {
  userId: string;
  authenticationType: AuthenticationType;

  sessionId?: string;
  deviceId?: string;

  apiKeyId?: string;
  apiKeyScopes?: string[];
}
