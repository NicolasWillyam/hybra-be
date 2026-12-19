"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Layers } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { container } from "@/infrastructure/config/container";

export default function ForgotPasswordPage() {
  const [step, setStep] = React.useState<"request" | "reset">("request");
  const [email, setEmail] = React.useState("");
  const [token, setToken] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await container.repositories.auth.forgotPassword(email.trim());
      setStep("reset");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể gửi yêu cầu đặt lại mật khẩu",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await container.repositories.auth.resetPassword(
        token.trim(),
        newPassword,
      );
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đặt lại mật khẩu thất bại",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 pt-12 pb-8 text-[#172b4d]">
      <div className="mx-auto flex w-full max-w-[380px] flex-col items-center">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#0c66e4] text-white">
            <Layers className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-[#172b4d]">
            H-Pro
          </span>
        </div>

        <h1 className="mt-6 text-center text-base font-semibold text-[#172b4d]">
          Can&apos;t log in?
        </h1>

        {error && (
          <div className="mt-4 w-full rounded-[3px] border border-[#f87168] bg-[#fff5f5] px-3 py-2 text-xs text-[#c9372c]">
            {error}
          </div>
        )}

        {done ? (
          <div className="mt-6 w-full space-y-4 text-center">
            <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1f845a]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Password updated successfully</span>
            </div>
            <Button asChild className="h-10 w-full font-semibold">
              <Link href="/login">Return to log in</Link>
            </Button>
          </div>
        ) : step === "request" ? (
          <form onSubmit={handleRequestReset} className="mt-6 w-full space-y-4">
            <p className="text-xs text-[#44546f]">
              We&apos;ll send a recovery code or link to your email address.
            </p>
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1 block text-xs font-semibold text-[#44546f]"
              >
                Email address
              </label>
              <Input
                id="reset-email"
                type="email"
                required
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 w-full font-semibold"
            >
              {loading ? "Sending..." : "Send recovery link"}
            </Button>
          </form>
        ) : (
          <form
            onSubmit={handleResetPassword}
            className="mt-6 w-full space-y-4"
          >
            <p className="text-xs text-[#44546f]">
              Enter the reset token sent to{" "}
              <strong className="text-[#172b4d]">{email}</strong> and your new
              password.
            </p>
            <div>
              <label
                htmlFor="reset-token"
                className="mb-1 block text-xs font-semibold text-[#44546f]"
              >
                Reset token / code
              </label>
              <Input
                id="reset-token"
                type="text"
                required
                placeholder="Enter token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-xs font-semibold text-[#44546f]"
              >
                New password
              </label>
              <Input
                id="new-password"
                type="password"
                required
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 w-full font-semibold"
            >
              {loading ? "Resetting..." : "Reset password"}
            </Button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-6 text-xs font-medium text-[#0c66e4] hover:underline"
        >
          Return to log in
        </Link>
      </div>

      <footer className="mt-12 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        <Layers className="h-3.5 w-3.5 text-[#0c66e4]" />
        <span>H-PRO</span>
      </footer>
    </div>
  );
}
