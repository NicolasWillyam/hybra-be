"use client";

import { useEffect, useState } from "react";
import { ApiKeyInfo, DeviceInfo, SessionInfo } from "@/domain/entities/auth-session.entity";
import { container } from "@/infrastructure/config/container";

export default function SecuritySettingsPage() {
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeyInfo[]>([]);

  useEffect(() => {
    container.repositories.security.getSessions().then(setSessions).catch(() => {});
    container.repositories.security.getDevices().then(setDevices).catch(() => {});
    container.repositories.security.getApiKeys().then(setApiKeys).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">Bảo mật, Phiên & Thiết bị</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Sessions ({sessions.length})</h2>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Devices ({devices.length})</h2>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">API Keys ({apiKeys.length})</h2>
        </div>
      </div>
    </div>
  );
}
