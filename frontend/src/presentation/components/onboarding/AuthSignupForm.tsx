"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { BrandLogo } from "./BrandLogo";

interface AuthSignupFormProps {
  defaultEmail?: string;
  onSubmitEmail: (email: string) => void;
  onSocialSelect?: (provider: string) => void;
}

const PROVIDERS = [
  { id: "google", label: "Google", dot: "bg-[#ea4335]" },
  { id: "microsoft", label: "Microsoft", dot: "bg-[#00a4ef]" },
  { id: "apple", label: "Apple", dot: "bg-[#172b4d]" },
  { id: "slack", label: "Slack", dot: "bg-[#e01e5a]" },
];

export function AuthSignupForm({
  defaultEmail = "",
  onSubmitEmail,
  onSocialSelect,
}: AuthSignupFormProps) {
  const [email, setEmail] = React.useState(defaultEmail);
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubmitEmail(email.trim());
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-10">
      <div className="mx-auto flex w-full max-w-[380px] flex-col items-center pt-4">
        <BrandLogo showParent />
        <h1 className="mt-6 text-center text-base font-semibold text-[#172b4d]">
          Get started with H-Pro
        </h1>
        <p className="mt-1 text-center text-xs text-[#44546f]">
          It&apos;s free for up to 10 users - no credit card needed.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44546f]">
              Work Email
            </label>
            <div className="relative">
              <Input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={
                  isValid
                    ? "border-[#1f845a] pr-9 focus:border-[#1f845a]"
                    : "pr-9"
                }
              />
              {isValid && (
                <CheckCircle2 className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-[#1f845a]" />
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
            </Link>{" "}
            and acknowledge the{" "}
            <Link href="/privacy" className="text-[#0c66e4] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <Button type="submit" className="h-10 w-full font-semibold">
            Sign up
          </Button>
        </form>

        <div className="my-5 flex w-full items-center gap-3">
          <div className="h-px flex-1 bg-[#dcdfe4]" />
          <span className="text-xs font-medium text-[#626f86]">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-[#dcdfe4]" />
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSocialSelect?.(p.id)}
              className="flex h-10 items-center justify-center gap-2 rounded-[3px] border border-[#dcdfe4] bg-white text-xs font-semibold text-[#172b4d] transition hover:bg-[#f7f8f9] cursor-pointer"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${p.dot}`} />
              <span>{p.label}</span>
            </button>
          ))}
        </div>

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

      <footer className="mt-10 text-center text-[10px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        H-PRO WORKSPACE
      </footer>
    </div>
  );
}
