"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { container } from "@/infrastructure/config/container";
import { Button } from "@/presentation/components/ui/button";
import { BrandLogo } from "./BrandLogo";
import { safeAuthErrorMessage } from "@/infrastructure/http/safe-error-message";

interface OtpVerificationStepProps {
  email: string;
  onVerify?: (code: string, registrationTicket: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
}

export function OtpVerificationStep({
  email,
  onVerify,
  onResend,
}: OtpVerificationStepProps) {
  const [digits, setDigits] = React.useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [verifying, setVerifying] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [infoMessage, setInfoMessage] = React.useState<string | null>(null);
  const verifyingRef = React.useRef(false);
  const resendingRef = React.useRef(false);
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const code = digits.join("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6 || verifyingRef.current) return;

    verifyingRef.current = true;
    setVerifying(true);
    setError(null);
    setInfoMessage(null);

    try {
      const registrationTicket =
        await container.verifyRegisterOtpUseCase.execute(email, code);
      if (!registrationTicket) {
        throw new Error("Missing registrationTicket");
      }
      await onVerify?.(code, registrationTicket);
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Invalid OTP code"));
    } finally {
      verifyingRef.current = false;
      setVerifying(false);
    }
  };

  const handleResendClick = async () => {
    if (resendingRef.current || verifyingRef.current) return;

    resendingRef.current = true;
    setResending(true);
    setError(null);
    setInfoMessage(null);

    try {
      await container.resendRegisterOtpUseCase.execute(email);
      setInfoMessage("A new code has been sent to your email.");
      await onResend?.();
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Failed to resend code"));
    } finally {
      resendingRef.current = false;
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-10">
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center pt-6">
        <BrandLogo />
        <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
          We&apos;ve emailed you a code
        </h1>
        <p className="mt-2 text-center text-xs text-[#44546f]">
          To complete your account setup, enter the code we&apos;ve sent to:
        </p>
        <p className="mt-0.5 text-center text-xs font-semibold text-[#172b4d]">
          {email}
        </p>

        {error && (
          <div className="mt-4 w-full rounded-[3px] border border-[#f87168] bg-[#ffeceb] px-3 py-2 text-xs text-[#ae2e24]">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mt-4 w-full rounded-[3px] border border-[#4bce97] bg-[#dcfff1] px-3 py-2 text-xs text-[#216e4e]">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-5">
          <div className="flex items-center justify-center gap-2">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputsRef.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="h-11 w-11 rounded-[3px] border border-[#8590a2] text-center text-base font-semibold text-[#172b4d] focus:border-[#0c66e4] focus:outline-none focus:ring-2 focus:ring-[#0c66e4]/20"
              />
            ))}
          </div>

          <Button
            type="submit"
            disabled={code.length < 6 || verifying}
            className="h-10 w-full font-semibold"
          >
            {verifying ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </span>
            ) : (
              "Verify"
            )}
          </Button>
        </form>

        <button
          type="button"
          disabled={resending || verifying}
          onClick={handleResendClick}
          className="mt-4 cursor-pointer text-xs font-medium text-[#0c66e4] hover:underline disabled:cursor-not-allowed disabled:text-[#626f86] disabled:no-underline"
        >
          {resending ? "Resending..." : "Didn't receive an email? Resend email"}
        </button>
      </div>

      <footer className="mt-10 text-center text-[10px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        H-PRO WORKSPACE
      </footer>
    </div>
  );
}
