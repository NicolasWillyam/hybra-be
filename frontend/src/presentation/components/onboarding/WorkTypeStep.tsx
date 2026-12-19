"use client";

import { BrandLogo } from "./BrandLogo";

const WORK_TYPES = [
  "Software development",
  "Product management",
  "Marketing",
  "Design",
  "Project management",
  "Operations",
  "IT support",
  "Human resources",
  "Customer service",
  "Legal",
  "Finance",
  "Sales",
  "Data science",
  "Other",
] as const;

interface WorkTypeStepProps {
  selected?: string;
  onSelect: (workType: string) => void;
}

export function WorkTypeStep({ selected, onSelect }: WorkTypeStepProps) {
  return (
    <div className="flex min-h-screen flex-col items-center bg-white px-4 py-10">
      <BrandLogo />
      <h1 className="mt-6 text-center text-xl font-semibold text-[#172b4d]">
        What kind of work do you do?
      </h1>
      <p className="mt-1.5 text-center text-xs text-[#44546f]">
        This helps us suggest templates that help your team do their best work.
      </p>

      <div className="mt-7 grid w-full max-w-[680px] grid-cols-1 gap-3 sm:grid-cols-2">
        {WORK_TYPES.map((item) => {
          const active = selected === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(item)}
              className={`flex h-11 items-center justify-center rounded-[4px] border px-4 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "border-[#0c66e4] bg-[#e9f2ff] text-[#0c66e4]"
                  : "border-[#dcdfe4] bg-white text-[#172b4d] hover:border-[#8590a2] hover:bg-[#f7f8f9]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
