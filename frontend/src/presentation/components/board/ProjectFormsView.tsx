"use client";

import React, { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  Plus,
  Copy,
  Check,
  ExternalLink,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WorkItemStatus } from "@/domain/board/work-item";
import {
  IssueDetailData,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";

export interface ProjectFormDefinition {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Draft";
  submissionsCount: number;
  linkedStatus: IssueStatusOption;
  defaultPriority: "Highest" | "High" | "Medium" | "Low";
  fields: {
    id: string;
    label: string;
    type: "Short text" | "Long text" | "Date" | "Select";
    required: boolean;
  }[];
  updatedAgo: string;
}

interface ProjectFormsViewProps {
  projectId: string;
  searchQuery?: string;
  onPromoteFormToIssue: (
    workStatus: WorkItemStatus,
    detail: IssueDetailData,
  ) => void;
}

const INITIAL_FORMS: ProjectFormDefinition[] = [
  {
    id: "form-design-request",
    name: "Landing Page Design Request",
    description:
      "Collect hero copy, target audience notes, and launch deadline for new landing sections.",
    status: "Active",
    submissionsCount: 6,
    linkedStatus: "TO DO",
    defaultPriority: "High",
    fields: [
      {
        id: "f1",
        label: "Campaign or section name",
        type: "Short text",
        required: true,
      },
      {
        id: "f2",
        label: "Creative brief & references",
        type: "Long text",
        required: true,
      },
      { id: "f3", label: "Target launch date", type: "Date", required: false },
    ],
    updatedAgo: "2 hours ago",
  },
  {
    id: "form-bug-qa",
    name: "UI / Responsive QA Intake",
    description:
      "Report layout issues, breakpoint bugs, or copy mismatches across desktop and mobile.",
    status: "Active",
    submissionsCount: 3,
    linkedStatus: "CONCEPTING",
    defaultPriority: "Highest",
    fields: [
      {
        id: "f4",
        label: "Affected screen / URL",
        type: "Short text",
        required: true,
      },
      {
        id: "f5",
        label: "Steps to reproduce",
        type: "Long text",
        required: true,
      },
      { id: "f6", label: "Device / Browser", type: "Select", required: true },
    ],
    updatedAgo: "Yesterday",
  },
  {
    id: "form-content-brief",
    name: "Copywriting & SEO Brief",
    description:
      "Draft messaging angles and keyword goals before creating copywriting work items.",
    status: "Draft",
    submissionsCount: 0,
    linkedStatus: "TO DO",
    defaultPriority: "Medium",
    fields: [
      { id: "f7", label: "Primary topic", type: "Short text", required: true },
      { id: "f8", label: "Key takeaways", type: "Long text", required: false },
    ],
    updatedAgo: "3 days ago",
  },
];

function mapModalStatusToWorkStatus(status: IssueStatusOption): WorkItemStatus {
  if (status === "TO DO" || status === "DONE") return "TODO";
  return status;
}

export function ProjectFormsView({
  projectId,
  searchQuery = "",
  onPromoteFormToIssue,
}: ProjectFormsViewProps) {
  const [forms, setForms] = useState<ProjectFormDefinition[]>(INITIAL_FORMS);
  const [localSearch, setLocalSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newFormName, setNewFormName] = useState("");
  const [newFormDesc, setNewFormDesc] = useState("");

  const [previewForm, setPreviewForm] = useState<ProjectFormDefinition | null>(
    null,
  );
  const [sampleSummary, setSampleSummary] = useState("");
  const [sampleNotes, setSampleNotes] = useState("");

  const combinedQuery = `${searchQuery} ${localSearch}`.trim().toLowerCase();

  const visibleForms = useMemo(() => {
    if (!combinedQuery) return forms;
    return forms.filter(
      (f) =>
        f.name.toLowerCase().includes(combinedQuery) ||
        f.description.toLowerCase().includes(combinedQuery),
    );
  }, [forms, combinedQuery]);

  const handleToggleStatus = (id: string) => {
    setForms((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status: f.status === "Active" ? "Draft" : "Active",
              updatedAgo: "Just now",
            }
          : f,
      ),
    );
  };

  const handleCopyShareLink = (form: ProjectFormDefinition) => {
    const shareUrl = `${window.location.origin}/projects/${projectId}/forms/${form.id}`;
    void navigator.clipboard?.writeText(shareUrl);
    setCopiedId(form.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleCreateForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormName.trim()) return;

    const created: ProjectFormDefinition = {
      id: `form-${crypto.randomUUID().slice(0, 8)}`,
      name: newFormName.trim(),
      description:
        newFormDesc.trim() ||
        "Custom intake form connected directly to project work items.",
      status: "Active",
      submissionsCount: 0,
      linkedStatus: "TO DO",
      defaultPriority: "Medium",
      fields: [
        { id: "n1", label: "Summary", type: "Short text", required: true },
        { id: "n2", label: "Details", type: "Long text", required: false },
      ],
      updatedAgo: "Just now",
    };

    setForms((prev) => [created, ...prev]);
    setNewFormName("");
    setNewFormDesc("");
    setCreateOpen(false);
  };

  const handleSubmitIntakeAsIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewForm) return;
    const title = sampleSummary.trim() || `${previewForm.name} submission`;

    const issueDetail: IssueDetailData = {
      id: `item-${crypto.randomUUID()}`,
      key: `LP-${Math.floor(20 + Math.random() * 70)}`,
      title,
      description: sampleNotes.trim() || previewForm.description,
      status: previewForm.linkedStatus,
      assignee: "Sam Lee",
      reporter: "Sam Lee",
      priority: previewForm.defaultPriority,
      labels: ["form-intake"],
      dueDate: "25 OCT",
      timeTracking: {
        loggedText: "",
        remainingText: "",
        progressPercent: 0,
        includeChildIssues: true,
      },
      startDate: null,
      category: null,
      team: null,
      createdAgo: "Just now",
      updatedAgo: "Just now",
      watchers: 1,
      likes: 0,
      childIssues: [],
      linkedIssues: [],
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "history",
          actorName: "Sam Lee",
          actorInitials: "SL",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: `created from form "${previewForm.name}"`,
        },
      ],
    };

    onPromoteFormToIssue(
      mapModalStatusToWorkStatus(previewForm.linkedStatus),
      issueDetail,
    );

    setForms((prev) =>
      prev.map((f) =>
        f.id === previewForm.id
          ? {
              ...f,
              submissionsCount: f.submissionsCount + 1,
              updatedAgo: "Just now",
            }
          : f,
      ),
    );

    setSampleSummary("");
    setSampleNotes("");
    setPreviewForm(null);
  };

  return (
    <div className="mt-4 flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="relative w-60">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search forms"
            className="h-8 rounded-[3px] border-slate-300 pl-8 text-[13px]"
          />
        </div>

        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-8 gap-1.5 rounded-[3px] bg-[#0052CC] px-3 text-[13px] font-semibold text-white hover:bg-[#0747A6]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create form
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleForms.map((form) => (
          <div
            key={form.id}
            className="flex flex-col justify-between rounded-[6px] border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-slate-300 hover:shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-blue-50 text-[#0052CC]">
                    <FileSpreadsheet className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-slate-900">
                      {form.name}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Updated {form.updatedAgo} · {form.fields.length} fields
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(form.id)}
                  className="focus:outline-none"
                >
                  <Badge
                    variant="secondary"
                    className={cn(
                      "cursor-pointer rounded-[3px] px-2 py-0.5 text-[11px] font-semibold",
                      form.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                    )}
                  >
                    {form.status}
                  </Badge>
                </button>
              </div>

              <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">
                {form.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {form.fields.slice(0, 3).map((field) => (
                  <span
                    key={field.id}
                    className="rounded-[3px] bg-[#F1F2F4] px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {field.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-500">
                <strong className="text-slate-800">
                  {form.submissionsCount}
                </strong>{" "}
                submissions
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopyShareLink(form)}
                  className="h-7 gap-1 rounded-[3px] px-2 text-xs text-slate-600 hover:bg-slate-100"
                >
                  {copiedId === form.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Link
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPreviewForm(form);
                    setSampleSummary("");
                    setSampleNotes("");
                  }}
                  className="h-7 gap-1 rounded-[3px] border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <span>Test &amp; Create issue</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create form</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateForm} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Form name
              </label>
              <Input
                autoFocus
                value={newFormName}
                onChange={(e) => setNewFormName(e.target.value)}
                placeholder="e.g. Design Review Request"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                rows={3}
                value={newFormDesc}
                onChange={(e) => setNewFormDesc(e.target.value)}
                placeholder="What information should submitters provide?"
                className="w-full rounded-[3px] border border-slate-300 p-2 text-[13px] focus:border-[#2684FF] focus:outline-none"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-[#0052CC] hover:bg-[#0747A6]">
                Create form
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(previewForm)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewForm(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-[#0052CC]" />
              <span>{previewForm?.name}</span>
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitIntakeAsIssue} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {previewForm?.fields[0]?.label ?? "Summary"} *
              </label>
              <Input
                autoFocus
                value={sampleSummary}
                onChange={(e) => setSampleSummary(e.target.value)}
                placeholder="e.g. Redesign hero CTA section"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {previewForm?.fields[1]?.label ?? "Details"}
              </label>
              <textarea
                rows={3}
                value={sampleNotes}
                onChange={(e) => setSampleNotes(e.target.value)}
                placeholder="Add context for the team..."
                className="w-full rounded-[3px] border border-slate-300 p-2 text-[13px] focus:border-[#2684FF] focus:outline-none"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPreviewForm(null)}
              >
                Close
              </Button>
              <Button type="submit" className="bg-[#0052CC] hover:bg-[#0747A6]">
                Submit &amp; convert to issue
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
