"use client";

import * as React from "react";
import {
  CheckCircle2,
  Columns3,
  GanttChart,
  Layers,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { Card } from "@/presentation/components/ui/Card";

const FEATURE_TABS = [
  {
    id: "boards",
    label: "Boards & Sprints",
    icon: Columns3,
    eyebrow: "VISUALIZE WORKFLOWS",
    title: "Move work forward with flexible Kanban & Scrum boards",
    description:
      "Customize columns, set WIP limits, and track team progress in real time without status meetings.",
    highlights: [
      "Drag-and-drop status transitions with instant progress sync",
      "Filter by assignee, priority, or issue type in one click",
      "Built-in sprint & backlog planning for agile teams",
    ],
  },
  {
    id: "timeline",
    label: "Timeline & Roadmaps",
    icon: GanttChart,
    eyebrow: "PLAN AHEAD",
    title: "Keep everyone aligned on the big picture",
    description:
      "Map out dependencies, milestones, and release dates so bottlenecks surface before they delay delivery.",
    highlights: [
      "Interactive Gantt timeline connected directly to your tasks",
      "Clear start/due date tracking across multiple epics",
      "Shareable roadmap views for stakeholders",
    ],
  },
  {
    id: "automation",
    label: "Workflows & RBAC",
    icon: Sparkles,
    eyebrow: "GOVERN & AUTOMATE",
    title: "Granular permissions and structured task ownership",
    description:
      "Assign clear owners, enforce role-based access control, and maintain a complete audit trail for every change.",
    highlights: [
      "Fine-grained roles & permissions per workspace and project",
      "Full activity & audit log history for compliance",
      "Instant task assignment and status notifications",
    ],
  },
] as const;

export function FeaturesSection() {
  const [activeId, setActiveId] = React.useState<string>("boards");
  const current =
    FEATURE_TABS.find((t) => t.id === activeId) ?? FEATURE_TABS[0];

  return (
    <section
      id="features"
      className="scroll-mt-14 bg-white px-4 py-20 text-[#172b4d]"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-wider text-[#0c66e4] uppercase">
            FEATURES
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Discover the features that make H-Pro so easy to use
          </h2>
          <p className="mt-3 text-sm text-[#44546f] sm:text-base">
            Everything your team needs to break down big ideas into deliverable
            tasks and track completion from day one.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {FEATURE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#0c66e4] bg-[#e9f2ff] text-[#0c66e4]"
                    : "border-[#dcdfe4] bg-white text-[#44546f] hover:border-[#8590a2] hover:text-[#172b4d]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-10 rounded-2xl border border-[#ebecf0] bg-[#f7f8f9] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-[11px] font-bold tracking-wider text-[#0c66e4] uppercase">
              {current.eyebrow}
            </span>
            <h3 className="mt-2 text-xl font-bold leading-snug text-[#172b4d] sm:text-2xl">
              {current.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#44546f]">
              {current.description}
            </p>
            <ul className="mt-5 space-y-2.5">
              {current.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs font-medium text-[#172b4d]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1f845a]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <Card className="overflow-hidden rounded-xl border-[#dcdfe4] bg-white p-4 shadow-md">
              <div className="mb-3 flex items-center justify-between border-b border-[#ebecf0] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0c66e4] text-white">
                    <Layers className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-bold text-[#172b4d]">
                    HPRO-CORE • Sprint 1
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#1f845a]">
                  <ListChecks className="h-3.5 w-3.5" />
                  <span>75% Complete</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    col: "TO DO",
                    badge: "bg-[#dcdfe4] text-[#44546f]",
                    items: [
                      {
                        key: "HPRO-12",
                        title: "Audit log export filter",
                        tag: "TASK",
                      },
                    ],
                  },
                  {
                    col: "IN PROGRESS",
                    badge: "bg-[#cce0ff] text-[#0055cc]",
                    items: [
                      {
                        key: "HPRO-09",
                        title: "Kanban drag & status rules",
                        tag: "STORY",
                      },
                      {
                        key: "HPRO-10",
                        title: "Assignee quick-picker UI",
                        tag: "TASK",
                      },
                    ],
                  },
                  {
                    col: "DONE",
                    badge: "bg-[#baf3db] text-[#1f845a]",
                    items: [
                      {
                        key: "HPRO-04",
                        title: "RBAC role permission matrix",
                        tag: "DONE",
                      },
                    ],
                  },
                ].map((group) => (
                  <div
                    key={group.col}
                    className="rounded-lg bg-[#f7f8f9] p-2.5"
                  >
                    <span
                      className={`inline-block rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold ${group.badge}`}
                    >
                      {group.col}
                    </span>
                    <div className="mt-2.5 space-y-2">
                      {group.items.map((card) => (
                        <div
                          key={card.key}
                          className="rounded border border-[#dcdfe4] bg-white p-2.5 shadow-2xs"
                        >
                          <p className="text-[11px] font-medium text-[#172b4d]">
                            {card.title}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-[#626f86]">
                            <span className="font-semibold text-[#0c66e4]">
                              {card.key}
                            </span>
                            <span className="rounded bg-[#f1f2f4] px-1.5 py-0.5 text-[9px] font-bold">
                              {card.tag}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
