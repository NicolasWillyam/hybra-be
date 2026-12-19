"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { BrandLogo } from "./BrandLogo";

interface SiteSetupStepProps {
  defaultSiteName?: string;
  domainSuffix?: string;
  onContinue: (siteSlug: string) => void;
}

export function SiteSetupStep({
  defaultSiteName = "hpro-team",
  domainSuffix = ".hpro.app",
  onContinue,
}: SiteSetupStepProps) {
  const [siteName, setSiteName] = React.useState(defaultSiteName);
  const cleanSlug = siteName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanSlug) return;
    onContinue(cleanSlug);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-10">
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center pt-6">
        <BrandLogo />
        <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
          Let&apos;s name your site
        </h1>
        <p className="mt-2 text-center text-xs leading-relaxed text-[#44546f]">
          Your site name is part of your H-Pro URL. Most people use their team
          or company name.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 w-full space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44546f]">
              Your site
            </label>
            <div className="flex h-10 items-center justify-between rounded-[3px] border-2 border-[#1f845a] bg-white px-3">
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#172b4d] focus:outline-none"
              />
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-[#626f86]">{domainSuffix}</span>
                {cleanSlug.length >= 2 && (
                  <CheckCircle2 className="h-4 w-4 text-[#1f845a]" />
                )}
              </div>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#626f86]">
              This site name is just a suggestion. Feel free to change to
              something your team will recognize.
            </p>
          </div>

          <Button type="submit" className="h-10 w-full font-semibold">
            Continue
          </Button>
        </form>
      </div>

      <footer className="mt-10 text-center text-[10px] font-bold tracking-[0.2em] text-[#44546f] uppercase">
        H-PRO WORKSPACE
      </footer>
    </div>
  );
}
