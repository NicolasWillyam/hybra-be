"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { container } from "@/infrastructure/config/container";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { BrandLogo } from "./BrandLogo";
import { safeAuthErrorMessage } from "@/infrastructure/http/safe-error-message";

interface AccountDetailsStepProps {
  email: string;
  registrationTicket?: string;
  defaultFullName?: string;
  onComplete?: (payload: {
    fullName: string;
    username: string;
    password: string;
  }) => void | Promise<void>;
}

function toValidUsername(value: string, fallbackEmail: string): string {
  const base = (value || fallbackEmail.split("@")[0] || "user")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");

  const normalized =
    base.length < 3 ? `${base}_user`.slice(0, 3) : base.slice(0, 30);
  return normalized.length >= 3 ? normalized : "user_account";
}

export function AccountDetailsStep({
  email,
  registrationTicket = "",
  defaultFullName = "",
  onComplete,
}: AccountDetailsStepProps) {
  const [fullName, setFullName] = React.useState(defaultFullName);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const submittingRef = React.useRef(false);

  const strengthScore = React.useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.min(score, 5);
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName || password.length < 8 || submittingRef.current) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
      }
      return;
    }

    if (!registrationTicket.trim()) {
      setError("Missing registration ticket. Please verify OTP again.");
      return;
    }

    const username = toValidUsername(trimmedName, email);

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      await container.repositories.auth.completeRegistration({
        registrationTicket: registrationTicket.trim(),
        username,
        password,
      });
      await onComplete?.({ fullName: trimmedName, username, password });
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Failed to complete registration"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-10">
      <div className="mx-auto flex w-full max-w-[380px] flex-col items-center pt-4">
        <BrandLogo />

        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#172b4d]">
          <span>Email address verified</span>
          <CheckCircle2 className="h-4 w-4 text-[#1f845a]" />
        </div>

        <h1 className="mt-4 text-center text-xl font-semibold text-[#172b4d]">
          Add your account details
        </h1>

        {error && (
          <div className="mt-4 w-full rounded-[3px] border border-[#f87168] bg-[#ffeceb] px-3 py-2 text-xs text-[#ae2e24]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-4">
          <div>
            <span className="block text-xs font-semibold text-[#44546f]">
              Email
            </span>
            <p className="mt-1 text-sm font-medium text-[#172b4d]">{email}</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44546f]">
              Full name
            </label>
            <Input
              required
              placeholder="Enter full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44546f]">
              Password
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="Create password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#44546f] hover:text-[#172b4d] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-colors ${
                    idx < strengthScore ? "bg-[#0c66e4]" : "bg-[#dcdfe4]"
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#626f86]">
            By signing up, I accept the{" "}
            <Link href="/terms" className="text-[#0c66e4] hover:underline">
              H-Pro Cloud Terms of Service
            </Link>{" "}
            and acknowledge the{" "}
            <Link href="/privacy" className="text-[#0c66e4] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <Button
            type="submit"
            disabled={submitting}
            className="h-10 w-full font-semibold"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </span>
            ) : (
              "Continue"
            )}
          </Button>
        </form>
      </div>

      <footer className="mt-10 text-center text-[10px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        H-PRO WORKSPACE
      </footer>
    </div>
  );
}
