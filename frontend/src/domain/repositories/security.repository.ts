import { ApiKeyInfo, DeviceInfo, SessionInfo } from "../entities/auth-session.entity";

export interface SecurityRepository {
  getSessions(): Promise<SessionInfo[]>;
  revokeSession(id: string): Promise<void>;
  revokeAllSessions(): Promise<void>;
  getDevices(): Promise<DeviceInfo[]>;
  removeDevice(id: string): Promise<void>;
  getApiKeys(): Promise<ApiKeyInfo[]>;
  createApiKey(name: string): Promise<{ apiKey: ApiKeyInfo; rawSecret: string }>;
  revokeApiKey(id: string): Promise<void>;
}
