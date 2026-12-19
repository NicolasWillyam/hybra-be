"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Card } from "@/presentation/components/ui/Card";

const TEMPLATE_CATEGORIES = [
  {
    id: "software",
    label: "Software",
    templates: [
      {
        name: "Kanban",
        badge: "POPULAR",
        description:
          "Visualize work, limit work-in-progress, and maximize flow efficiency.",
        accent: "bg-[#f5cd47]",
      },
      {
        name: "Scrum",
        badge: "AGILE",
        description:
          "Plan, prioritize, and schedule sprints using the Scrum framework.",
        accent: "bg-[#9f8fef]",
      },
      {
        name: "Bug Tracking",
        badge: "QA",
        description:
          "Capture, triage, and resolve software defects with clear priority levels.",
        accent: "bg-[#f87168]",
      },
    ],
  },
  {
    id: "design",
    label: "Design & Product",
    templates: [
      {
        name: "Web design process",
        badge: "RECOMMENDED",
        description:
          "Build web pages while keeping designers and developers on the same page.",
        accent: "bg-[#82b536]",
      },
      {
        name: "Product Launch",
        badge: "GTM",
        description:
          "Coordinate cross-functional milestones from discovery to release.",
        accent: "bg-[#579dff]",
      },
      {
        name: "Design System",
        badge: "UI/UX",
        description:
          "Track component specs, tokens, and implementation reviews.",
        accent: "bg-[#60c6a8]",
      },
    ],
  },
  {
    id: "ops",
    label: "Operations & IT",
    templates: [
      {
        name: "Project Management",
        badge: "CORE",
        description:
          "Manage tasks, deadlines, and team workload in one shared workspace.",
        accent: "bg-[#0c66e4]",
      },
      {
        name: "IT Service Desk",
        badge: "SUPPORT",
        description:
          "Track internal requests, approvals, and SLA resolution targets.",
        accent: "bg-[#6e5dc6]",
      },
      {
        name: "Content Calendar",
        badge: "MARKETING",
        description: "Plan campaigns, review drafts, and publish on schedule.",
        accent: "bg-[#e56910]",
      },
    ],
  },
] as const;

export function TemplatesSection() {
  const [categoryId, setCategoryId] = React.useState<string>("software");
  const activeCategory =
    TEMPLATE_CATEGORIES.find((c) => c.id === categoryId) ??
    TEMPLATE_CATEGORIES[0];

  return (
    <section
      id="templates"
      className="scroll-mt-14 bg-white px-4 py-20 text-[#172b4d]"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-wider text-[#0c66e4] uppercase">
            TEMPLATES
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Get started fast with templates for every team
          </h2>
          <p className="mt-3 text-sm text-[#44546f]">
            Choose a pre-configured workflow and customize columns, task types,
            and permissions anytime.
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => {
            const active = cat.id === categoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#0c66e4] text-white"
                    : "bg-[#f1f2f4] text-[#44546f] hover:bg-[#dcdfe4] hover:text-[#172b4d]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {activeCategory.templates.map((tpl) => (
            <Card
              key={tpl.name}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border-[#dcdfe4] bg-white transition hover:border-[#0c66e4] hover:shadow-md"
            >
              <div>
                <div className="relative flex h-36 items-center justify-center bg-[#f3f8ff] p-4">
                  <div
                    className={`h-20 w-28 -rotate-6 rounded-md opacity-85 ${tpl.accent}`}
                  />
                  <div className="absolute w-36 rounded border border-[#dcdfe4] bg-white p-2.5 shadow-xs">
                    <div className="h-2 w-14 rounded bg-[#0c66e4]" />
                    <div className="mt-2 space-y-1.5">
                      <div className="h-2 w-full rounded bg-[#ebecf0]" />
                      <div className="h-2 w-3/4 rounded bg-[#ebecf0]" />
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <span className="inline-block rounded-[3px] bg-[#e9f2ff] px-2 py-0.5 text-[10px] font-bold text-[#0c66e4]">
                    {tpl.badge}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[#172b4d]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44546f]">
                    {tpl.description}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#ebecf0] px-5 py-3">
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0c66e4] group-hover:underline"
                >
                  <span>Use template</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button
            asChild
            variant="outline"
            className="rounded-full px-6 text-xs font-semibold"
          >
            <Link href="/onboarding">Explore all templates</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
