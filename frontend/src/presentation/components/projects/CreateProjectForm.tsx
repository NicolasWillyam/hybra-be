"use client";

import * as React from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Lock,
  Users,
} from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Select } from "@/presentation/components/ui/Select";

interface CreateProjectFormProps {
  initialName?: string;
  initialTemplate?: string;
  onBack?: () => void;
  onSubmit?: (payload: {
    name: string;
    key: string;
    template: string;
    projectType: string;
    access: string;
  }) => Promise<void> | void;
  projectCreationBlocked?: boolean;
}

function generateKey(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  return (letters || "HP").slice(0, 4);
}

export function CreateProjectForm({
  initialName = "",
  initialTemplate = "Web design process",
  onBack,
  onSubmit,
  projectCreationBlocked = false,
}: CreateProjectFormProps) {
  const [name, setName] = React.useState(initialName);
  const [key, setKey] = React.useState(
    initialName ? generateKey(initialName) : "",
  );
  const [keyTouched, setKeyTouched] = React.useState(false);
  const [projectType, setProjectType] = React.useState("Team-managed");
  const [access, setAccess] = React.useState("Open");
  const [showMore, setShowMore] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!keyTouched) {
      setKey(generateKey(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || projectCreationBlocked || !onSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        key: (key || generateKey(name)).toUpperCase(),
        template: initialTemplate,
        projectType,
        access,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="px-6 pt-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#44546f] hover:text-[#172b4d] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to project template</span>
        </button>
      </div>

      <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 px-6 py-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="text-2xl font-semibold text-[#172b4d]">
            Create project
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#44546f]">
            Explore what&apos;s possible when you collaborate with your team.
            Edit project details anytime in project settings.
          </p>
          {projectCreationBlocked ? (
            <p role="status" className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
              Project creation is blocked until the backend accepts and authorizes a workspace association. The current CreateProjectDto has no workspaceId, so this form cannot safely create a workspace project.
            </p>
          ) : null}
          <p className="mt-3 text-[11px] text-[#626f86]">
            Required fields are marked with an asterisk{" "}
            <span className="text-[#c9372c]">*</span>
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                Name <span className="text-[#c9372c]">*</span>
              </label>
              <Input
                required
                placeholder="Try a team name, project goal, milestone..."
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#44546f]">
                  Template
                </span>
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs font-medium text-[#0c66e4] hover:underline cursor-pointer"
                >
                  More templates
                </button>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="flex w-full items-center justify-between rounded-md border border-[#dcdfe4] bg-white p-3 text-left transition hover:bg-[#f7f8f9] cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded bg-[#f1f2f4]">
                    <div className="h-7 w-8 rounded-xs border border-[#8590a2] bg-[#f5cd47]" />
                  </div>
                  <div>
                    <span className="inline-block rounded-[3px] bg-[#dcdfe4] px-1.5 py-0.5 text-[10px] font-bold text-[#44546f] uppercase">
                      RECOMMENDED
                    </span>
                    <div className="mt-1 text-xs font-bold text-[#172b4d]">
                      {initialTemplate}
                    </div>
                    <div className="text-[11px] font-medium text-[#0c66e4]">
                      H-Pro
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#44546f]">
                      For designers and developers to track web design tasks and
                      stay aligned
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#44546f]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0c66e4] hover:underline cursor-pointer"
            >
              {showMore ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Show more</span>
            </button>

            {showMore && (
              <div className="space-y-4 pt-1">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                    Project type
                  </label>
                  <Select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                  >
                    <option value="Team-managed">Team-managed</option>
                    <option value="Company-managed">Company-managed</option>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                    Key <span className="text-[#c9372c]">*</span>
                  </label>
                  <Input
                    required
                    maxLength={8}
                    value={key}
                    onChange={(e) => {
                      setKeyTouched(true);
                      setKey(e.target.value.toUpperCase());
                    }}
                    className="max-w-[140px]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                    Access <span className="text-[#c9372c]">*</span>
                  </label>
                  <Select
                    value={access}
                    onChange={(e) => setAccess(e.target.value)}
                  >
                    <option value="Open">Open</option>
                    <option value="Limited">Limited</option>
                    <option value="Private">Private</option>
                  </Select>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={submitting || projectCreationBlocked}
                className="font-semibold"
              >
                {submitting ? "Creating..." : "Create Project"}
              </Button>
            </div>
          </form>
        </div>

        <div className="hidden lg:col-span-7 lg:flex lg:items-center lg:justify-center">
          <div className="relative flex h-[380px] w-full max-w-[520px] items-center justify-center">
            <div className="h-72 w-80 rounded-[42%_58%_65%_35%/40%_45%_55%_60%] bg-[#0c66e4]" />
            <div className="absolute w-full max-w-[430px] rounded-lg border border-[#dcdfe4] bg-white p-4 shadow-lg">
              <div className="mb-3 flex items-center justify-between border-b border-[#ebecf0] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0c66e4] text-white">
                    <Lock className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-[#172b4d]">
                    {name.trim() || "Untitled project"}
                  </span>
                </div>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#172b4d] text-[10px] font-bold text-white">
                  HP
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 text-xs">
                <div className="col-span-3 space-y-2 border-r border-[#ebecf0] pr-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#dcdfe4]" />
                      <span className="h-2 w-full rounded bg-[#ebecf0]" />
                    </div>
                  ))}
                  <div className="pt-6 text-[10px] text-[#626f86] flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>{projectType}</span>
                  </div>
                </div>

                <div className="col-span-9 divide-y divide-[#ebecf0]">
                  {[
                    { code: "KEY-1", bar: "bg-[#dcdfe4]", dot: "bg-[#f87168]" },
                    { code: "KEY-2", bar: "bg-[#dcdfe4]", dot: "bg-[#579dff]" },
                    { code: "KEY-3", bar: "bg-[#cce0ff]", dot: "bg-[#f87168]" },
                    { code: "KEY-4", bar: "bg-[#cce0ff]", dot: "bg-[#f87168]" },
                    { code: "KEY-5", bar: "bg-[#cce0ff]", dot: "bg-[#f87168]" },
                    { code: "KEY-6", bar: "bg-[#baf3db]", dot: "bg-[#579dff]" },
                    { code: "KEY-7", bar: "bg-[#baf3db]", dot: "bg-[#f87168]" },
                  ].map((row) => (
                    <div
                      key={row.code}
                      className="flex items-center justify-between py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="h-3 w-3 rounded-[2px] border border-[#0c66e4] bg-[#e9f2ff]" />
                        <span className="text-[11px] font-semibold text-[#0c66e4]">
                          {key || row.code}
                        </span>
                        <span className="h-2 w-24 rounded bg-[#ebecf0]" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-10 rounded-xs ${row.bar}`} />
                        <span
                          className={`h-3 w-3 rounded-full opacity-70 ${row.dot}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
