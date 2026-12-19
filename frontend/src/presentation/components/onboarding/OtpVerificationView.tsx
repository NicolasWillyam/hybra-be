"use client";

import * as React from "react";
import { Layers } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/presentation/components/ui/input-otp";

interface OtpVerificationViewProps {
  email: string;
  onVerify: (otp: string) => void;
  onResend?: () => void;
}

export function OtpVerificationView({
  email,
  onVerify,
  onResend,
}: OtpVerificationViewProps) {
  const [value, setValue] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onVerify(value.trim());
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 pt-12 pb-8 text-[#172b4d]">
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#0c66e4] text-white">
            <Layers className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-[#172b4d]">
            H-Pro
          </span>
        </div>

        <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
          We&apos;ve emailed you a code
        </h1>
        <p className="mt-2 text-center text-xs text-[#44546f]">
          To complete your account setup, enter the code we&apos;ve sent to:
        </p>
        <p className="mt-1 text-center text-xs font-medium text-[#172b4d]">
          {email}
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex w-full flex-col items-center space-y-5"
        >
          <InputOTP maxLength={6} value={value} onChange={setValue}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>

          <Button
            type="submit"
            className="h-10 w-full max-w-[360px] font-semibold"
          >
            Verify
          </Button>
        </form>

        <button
          type="button"
          onClick={onResend}
          className="mt-4 text-xs font-medium text-[#0c66e4] hover:underline cursor-pointer"
        >
          Didn&apos;t receive an email? Resend email
        </button>
      </div>

      <footer className="mt-12 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        <Layers className="h-3.5 w-3.5 text-[#0c66e4]" />
        <span>H-PRO</span>
      </footer>
    </div>
  );
}
