"use client";

import { container } from "@/infrastructure/config/container";
import { useAuth } from "./useAuth";

export function usePermission(permissionCode: string): boolean {
  const { user } = useAuth();
  return container.useCases.checkPermission.execute(user, permissionCode);
}
