export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface SessionInfo {
  id: string;
  userAgent?: string;
  ipAddress?: string;
  createdAt: string;
  expiresAt?: string;
  isCurrent?: boolean;
}

export interface DeviceInfo {
  id: string;
  deviceName: string;
  platform?: string;
  lastActiveAt: string;
}

export interface ApiKeyInfo {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  expiresAt?: string;
}
