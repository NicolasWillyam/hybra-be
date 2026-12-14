export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
  deviceId: string;
  authenticationType: string;
}
