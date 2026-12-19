"use client";

import * as React from "react";
import { Button } from "@/presentation/components/ui/button";
import { BrandLogo } from "./BrandLogo";

export interface TemplateOption {
  id: string;
  title: string;
  description: string;
  accentBg: string;
  secondaryBg: string;
}

const TEMPLATES: TemplateOption[] = [
  {
    id: "kanban",
    title: "Kanban",
    description:
      "Manage design projects effectively, visualize tasks, and see team workload",
    accentBg: "bg-[#f5cd47]",
    secondaryBg: "bg-[#9f8fef]",
  },
  {
    id: "web-design-process",
    title: "Web design process",
    description:
      "Build web pages plus keep designers and developers on the same page.",
    accentBg: "bg-[#82b536]",
    secondaryBg: "bg-[#f5cd47]",
  },
  {
    id: "scrum",
    title: "Scrum",
    description: "Plan, prioritize, and schedule sprints using scrum framework",
    accentBg: "bg-[#9f8fef]",
    secondaryBg: "bg-[#f5cd47]",
  },
];

interface TemplateSelectStepProps {
  defaultTemplateId?: string;
  onBack?: () => void;
  onContinue: (templateId: string) => void;
}

export function TemplateSelectStep({
  defaultTemplateId = "web-design-process",
  onBack,
  onContinue,
}: TemplateSelectStepProps) {
  const [selectedId, setSelectedId] = React.useState(defaultTemplateId);

  return (
    <div className="flex min-h-screen flex-col items-center bg-white px-4 py-10">
      <BrandLogo />
      <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
        Select a template to get started
      </h1>
      <p className="mt-1.5 text-center text-xs text-[#44546f]">
        You can always change this later. Selecting a template won&apos;t limit
        what you can do.
      </p>

      <div className="mt-7 w-full max-w-[820px] rounded-xl bg-[#f3f8ff] p-6">
        <div className="mb-5 flex items-center justify-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-[#9f8fef]" />
          <span className="h-3.5 w-3.5 rounded-[2px] bg-[#60c6a8]" />
          <span className="h-3.5 w-3.5 rotate-45 bg-[#f5cd47]" />
          <span className="ml-1 text-sm font-semibold text-[#172b4d]">
            Design
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TEMPLATES.map((tpl) => {
            const active = selectedId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`flex flex-col rounded-lg bg-white p-4 text-left transition cursor-pointer ${
                  active
                    ? "border-2 border-[#0c66e4] shadow-sm"
                    : "border border-[#dcdfe4] hover:border-[#8590a2]"
                }`}
              >
                <div className="relative mb-4 flex h-36 w-full items-center justify-center overflow-hidden rounded-md bg-[#f7f8f9]">
                  <div
                    className={`absolute h-24 w-28 -rotate-12 rounded-sm opacity-90 ${tpl.accentBg}`}
                  />
                  <div
                    className={`absolute h-24 w-28 rotate-12 rounded-sm opacity-80 ${tpl.secondaryBg}`}
                  />
                  <div className="relative z-10 w-36 rounded border border-[#dcdfe4] bg-white p-2.5 shadow-xs">
                    <div className="mb-2 h-2 w-16 rounded bg-[#dcdfe4]" />
                    <div className="space-y-1.5">
                      <div className="h-2 w-full rounded bg-[#f1f2f4]" />
                      <div className="h-2 w-4/5 rounded bg-[#f1f2f4]" />
                      <div className="h-2 w-3/5 rounded bg-[#f1f2f4]" />
                    </div>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-[#172b4d]">
                  {tpl.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#44546f]">
                  {tpl.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        {onBack && (
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
        )}
        <Button type="button" onClick={() => onContinue(selectedId)}>
          Continue
        </Button>
      </div>
    </div>
  );
}
