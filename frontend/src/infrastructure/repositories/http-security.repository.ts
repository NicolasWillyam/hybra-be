import { ApiKeyInfo, DeviceInfo, SessionInfo } from "@/domain/entities/auth-session.entity";
import { SecurityRepository } from "@/domain/repositories/security.repository";
import { HttpClient } from "../http/http-client";

export class HttpSecurityRepository implements SecurityRepository {
  constructor(private readonly http: HttpClient) {}

  getSessions(): Promise<SessionInfo[]> {
    return this.http.get<SessionInfo[]>("/sessions");
  }

  async revokeSession(id: string): Promise<void> {
    await this.http.delete(`/sessions/${id}`);
  }

  async revokeAllSessions(): Promise<void> {
    await this.http.delete("/sessions");
  }

  getDevices(): Promise<DeviceInfo[]> {
    return this.http.get<DeviceInfo[]>("/devices");
  }

  async removeDevice(id: string): Promise<void> {
    await this.http.delete(`/devices/${id}`);
  }

  getApiKeys(): Promise<ApiKeyInfo[]> {
    return this.http.get<ApiKeyInfo[]>("/api-keys");
  }

  createApiKey(name: string): Promise<{ apiKey: ApiKeyInfo; rawSecret: string }> {
    return this.http.post<{ apiKey: ApiKeyInfo; rawSecret: string }>("/api-keys", { name });
  }

  async revokeApiKey(id: string): Promise<void> {
    await this.http.delete(`/api-keys/${id}`);
  }
}
