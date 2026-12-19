"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Lightbulb,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuickstartState } from "@/shared/hooks/useQuickstartState";
import { cn } from "@/lib/utils";

const INITIAL_CHECKLIST = [
  { id: "c1", title: "Project created", done: true },
  { id: "c2", title: "Get started with list", done: true, hasGuide: true },
  { id: "c3", title: "View dates on calendar", done: false },
  { id: "c4", title: "Plan ahead with timeline", done: false },
  {
    id: "c5",
    title: "Collect information for your team with forms",
    done: false,
  },
  { id: "c6", title: "Personalize your project", done: false },
  { id: "c7", title: "Find help and give feedback", done: false },
];

interface QuickstartDrawerProps {
  projectId: string;
  onGuideToList?: () => void;
}

export function QuickstartDrawer({
  projectId,
  onGuideToList,
}: QuickstartDrawerProps) {
  const { hydrated, mode, openDrawer, dismissToPill, hideCompletely } =
    useQuickstartState(projectId);

  const [expanded, setExpanded] = useState(false);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);

  if (!hydrated || mode === "hidden") {
    return null;
  }

  const completedCount = checklist.filter((i) => i.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  const toggleStep = (id: string) => {
    setChecklist((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, done: !step.done } : step,
      ),
    );
  };

  if (mode === "minimized") {
    return (
      <div className="fixed right-6 bottom-5 z-40 inline-flex items-center rounded-full bg-[#403294] text-white shadow-lg ring-1 ring-black/10 transition-transform hover:scale-[1.02]">
        <button
          type="button"
          onClick={openDrawer}
          className="inline-flex items-center gap-2 py-2 pr-2.5 pl-3.5 text-xs font-semibold"
        >
          <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
          <span>Quickstart</span>
        </button>
        <button
          type="button"
          onClick={hideCompletely}
          aria-label="Close Quickstart pill"
          className="mr-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <aside
      className={cn(
        "animate-in slide-in-from-right-4 fade-in-0 flex shrink-0 flex-col justify-between border-l border-slate-200 bg-[#F7F8F9] transition-all duration-200",
        expanded ? "w-96" : "w-72",
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="relative h-28 w-full shrink-0 bg-gradient-to-r from-[#5243AA] via-[#365B9D] to-[#2684FF] p-4 text-white">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label="Toggle drawer width"
            className="absolute top-3 right-3 rounded p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
          <h3 className="mt-10 text-lg font-semibold tracking-tight">
            Quickstart
          </h3>
        </div>

        <div className="h-1.5 w-full bg-slate-200">
          <div
            className="h-full bg-[#4C9AFF] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="divide-y divide-slate-200/80">
          {checklist.map((step) => (
            <div
              key={step.id}
              className="bg-white/80 transition-colors hover:bg-white"
            >
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className="flex w-full items-start gap-2.5 px-4 py-3 text-left"
              >
                {step.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4C9AFF]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span
                  className={cn(
                    "text-[13px] leading-snug font-medium",
                    step.done ? "text-slate-800" : "text-slate-700",
                  )}
                >
                  {step.title}
                </span>
              </button>

              {step.hasGuide && (
                <div className="px-4 pb-3.5 pl-10">
                  <div className="rounded-md border border-slate-200 bg-white p-2.5 shadow-2xs">
                    <div className="mb-1.5 text-[11px] font-semibold text-slate-700">
                      List
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full rounded bg-slate-100" />
                      <div className="h-1.5 w-4/5 rounded bg-blue-100" />
                      <div className="h-1.5 w-3/5 rounded bg-purple-100" />
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                    The list view helps you manage and update your work items
                    quickly and easily, just like the spreadsheets you&apos;re
                    familiar with.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={onGuideToList}
                    className="mt-2.5 h-7 rounded-[3px] bg-[#6554C0] px-3 text-xs font-medium text-white hover:bg-[#5243AA]"
                  >
                    Guide me
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-[#F7F8F9] p-3 text-center">
        <button
          type="button"
          onClick={dismissToPill}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0052CC] hover:underline"
        >
          <X className="h-3 w-3" />
          Dismiss Quickstart
        </button>
      </div>
    </aside>
  );
}
