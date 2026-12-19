"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  FolderKanban,
  Users,
} from "lucide-react";
import { Card } from "@/presentation/components/ui/Card";

const GUIDE_STEPS = [
  {
    step: "01",
    icon: FolderKanban,
    title: "Create your workspace & project",
    description:
      "Pick a ready-made template for software, design, or operations and configure your project key in seconds.",
    href: "/onboarding",
    cta: "Start setup",
  },
  {
    step: "02",
    icon: Users,
    title: "Invite teammates & assign roles",
    description:
      "Control who can create, assign, or close tasks using built-in Role-Based Access Control (RBAC).",
    href: "/settings/access-control",
    cta: "Explore RBAC",
  },
  {
    step: "03",
    icon: CheckSquare,
    title: "Break work down & track progress",
    description:
      "Create tasks, set priorities, assign owners, and monitor live completion rates across Board and List views.",
    href: "/projects",
    cta: "View projects",
  },
];

export function ProductGuideSection() {
  return (
    <section
      id="guide"
      className="scroll-mt-14 border-y border-[#ebecf0] bg-[#f7f8f9] px-4 py-20 text-[#172b4d]"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0c66e4] uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              <span>PRODUCT GUIDE</span>
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
              From idea to done in three simple steps
            </h2>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0c66e4] hover:underline"
          >
            <span>Launch interactive onboarding</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {GUIDE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="flex flex-col justify-between rounded-xl border-[#dcdfe4] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e9f2ff] text-[#0c66e4]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-extrabold tracking-widest text-[#8590a2]">
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-bold text-[#172b4d]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#44546f]">
                    {item.description}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-[#0c66e4] hover:underline"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
