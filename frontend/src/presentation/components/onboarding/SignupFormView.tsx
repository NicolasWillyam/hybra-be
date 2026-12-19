"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Layers, Loader2 } from "lucide-react";
import { container } from "@/infrastructure/config/container";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { safeAuthErrorMessage } from "@/infrastructure/http/safe-error-message";

interface SignupFormViewProps {
  defaultEmail?: string;
  onSubmitEmail?: (email: string) => void | Promise<void>;
}

export function SignupFormView({
  defaultEmail = "",
  onSubmitEmail,
}: SignupFormViewProps) {
  const [email, setEmail] = React.useState(defaultEmail);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const submittingRef = React.useRef(false);
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isValidEmail || submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      await container.requestRegisterOtpUseCase.execute(trimmedEmail);
      await onSubmitEmail?.(trimmedEmail);
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Failed to send OTP"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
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
          Get started with H-Pro
        </h1>
        <p className="mt-1 text-center text-xs text-[#44546f]">
          It&apos;s free for up to 10 users - no credit card needed.
        </p>

        {error && (
          <div className="mt-4 w-full rounded-[4px] border border-[#f87168] bg-[#ffeceb] px-3 py-2 text-xs text-[#ae2e24]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-4">
          <div>
            <label
              htmlFor="work-email"
              className="mb-1 block text-xs font-semibold text-[#44546f]"
            >
              Work Email
            </label>
            <div className="relative">
              <Input
                id="work-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={
                  isValidEmail
                    ? "h-11 border-2 border-[#1f845a] pr-10 focus:border-[#1f845a] focus:ring-0"
                    : "h-11 pr-10"
                }
              />
              {isValidEmail && (
                <CheckCircle2 className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#1f845a]" />
              )}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#626f86]">
              Find teammates, plus keep work and life separate by using your
              work email.
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-[#626f86]">
            By signing up, I accept the{" "}
            <Link href="/terms" className="text-[#0c66e4] hover:underline">
              H-Pro Customer Agreement
            </Link>
            , which incorporates by reference the{" "}
            <Link href="/terms" className="text-[#0c66e4] hover:underline">
              Product-Specific Terms
            </Link>
            , and acknowledge the{" "}
            <Link href="/privacy" className="text-[#0c66e4] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <Button
            type="submit"
            disabled={!isValidEmail || submitting}
            className="h-10 w-full font-semibold"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending code...
              </span>
            ) : (
              "Sign up"
            )}
          </Button>
        </form>

        <p className="mt-6 text-xs text-[#44546f]">
          Already have H-Pro?{" "}
          <Link
            href="/login"
            className="font-medium text-[#0c66e4] hover:underline"
          >
            Login
          </Link>
        </p>
      </div>

      <footer className="mt-12 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        <Layers className="h-3.5 w-3.5 text-[#0c66e4]" />
        <span>H-PRO</span>
      </footer>
    </div>
  );
}
