"use client";

import Link from "next/link";
import { Globe, KeyRound, ShieldCheck, Users2 } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";

const ENTERPRISE_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Enterprise-grade Security & Audit Logs",
    description:
      "Track every user action, session, and device login with immutable audit trails and instant session revocation.",
  },
  {
    icon: KeyRound,
    title: "Fine-grained RBAC & API Keys",
    description:
      "Define custom roles and permission matrices while managing scoped API keys for automated CI/CD workflows.",
  },
  {
    icon: Globe,
    title: "99.95% Guaranteed Uptime SLA",
    description:
      "Built for mission-critical delivery with multi-region availability and zero-downtime deployments.",
  },
  {
    icon: Users2,
    title: "Unlimited Workspaces & Scale",
    description:
      "Connect thousands of contributors across engineering, product, and operations with centralized governance.",
  },
];

export function EnterpriseSection() {
  return (
    <section
      id="enterprise"
      className="scroll-mt-14 bg-[#091e42] px-4 py-20 text-white"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-[3px] bg-[#1d3b6e] px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#85b8ff] uppercase">
              H-PRO ENTERPRISE
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight sm:text-4xl">
              Scale across your organization with confidence
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#b3bac5]">
              Centralized identity, role-based access control, and full
              auditability designed for high-compliance teams.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                asChild
                className="h-11 rounded-full px-6 text-xs font-semibold"
              >
                <Link href="/onboarding">Contact sales</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full border-[#44546f] bg-transparent px-6 text-xs font-semibold text-white hover:bg-[#172b4d]"
              >
                <Link href="/settings/audit-logs">View security controls</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {ENTERPRISE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#223961] bg-[#102954] p-5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0c66e4]/25 text-[#579dff]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#b3bac5]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
