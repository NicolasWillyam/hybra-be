"use client";

import * as React from "react";
import { LoginView } from "@/presentation/components/auth/LoginView";
import { useAuth } from "@/presentation/hooks/useAuth";

export default function LoginPage() {
  const { login } = useAuth();

  const handleLoginSubmit = React.useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      await login({ email, password }, "/works");
    },
    [login],
  );

  return (
    <LoginView
      onLoginSubmit={handleLoginSubmit}
    />
  );
}
