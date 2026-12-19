"use client";

import React, { useMemo, useState } from "react";
import { FileText, Plus, Star, Pencil, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { WorkItemStatus } from "@/domain/board/work-item";
import { IssueDetailData } from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";

export interface ProjectDocPage {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorInitials: string;
  updatedAgo: string;
  starred: boolean;
}

interface ProjectPagesViewProps {
  projectTitle: string;
  searchQuery?: string;
  onCreateIssueFromPage: (
    workStatus: WorkItemStatus,
    detail: IssueDetailData,
  ) => void;
}

const INITIAL_PAGES: ProjectDocPage[] = [
  {
    id: "page-spec",
    title: "Landing Page Product & Design Spec",
    content:
      "Goal: Launch a high-converting Landing page with clear value proposition, wireframe validation, and responsive UI components.\n\nKey milestones:\n- Complete target audience & competitor research\n- Finalize wireframe and interactive prototype\n- Ship responsive UI design and SEO copywriting",
    authorName: "Sam Lee",
    authorInitials: "SL",
    updatedAgo: "20 minutes ago",
    starred: true,
  },
  {
    id: "page-design-system",
    title: "UI Tokens & Component Guidelines",
    content:
      "Use clean spacing, crisp borders (#DFE1E6 / slate-200), Jira brand blue (#0052CC) for primary actions, and consistent status badges across Board, List, Calendar, and Modal views.",
    authorName: "Sam Lee",
    authorInitials: "SL",
    updatedAgo: "2 hours ago",
    starred: false,
  },
  {
    id: "page-qa-checklist",
    title: "Launch QA & Handoff Notes",
    content:
      "Verify drag-and-drop column transitions, issue detail modals (Comments, History, Work log), child issues progress bars, and mobile responsiveness before release.",
    authorName: "Sam Lee",
    authorInitials: "SL",
    updatedAgo: "Yesterday",
    starred: false,
  },
];

export function ProjectPagesView({
  projectTitle,
  searchQuery = "",
  onCreateIssueFromPage,
}: ProjectPagesViewProps) {
  const [pages, setPages] = useState<ProjectDocPage[]>(INITIAL_PAGES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_PAGES[0].id);
  const [filterMode, setFilterMode] = useState<"All" | "Starred">("All");
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");

  const visiblePages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pages.filter((p) => {
      if (filterMode === "Starred" && !p.starred) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q)
      );
    });
  }, [pages, filterMode, searchQuery]);

  const activePage =
    visiblePages.find((p) => p.id === selectedId) ?? visiblePages[0] ?? null;

  const handleCreatePage = () => {
    const created: ProjectDocPage = {
      id: `page-${crypto.randomUUID().slice(0, 8)}`,
      title: `Untitled page (${pages.length + 1})`,
      content:
        "Start writing project notes, decisions, or meeting summaries...",
      authorName: "Sam Lee",
      authorInitials: "SL",
      updatedAgo: "Just now",
      starred: false,
    };
    setPages((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setDraftTitle(created.title);
    setDraftContent(created.content);
    setIsEditing(true);
  };

  const handleStartEdit = (page: ProjectDocPage) => {
    setDraftTitle(page.title);
    setDraftContent(page.content);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!activePage) return;
    setPages((prev) =>
      prev.map((p) =>
        p.id === activePage.id
          ? {
              ...p,
              title: draftTitle.trim() || p.title,
              content: draftContent,
              updatedAgo: "Just now",
            }
          : p,
      ),
    );
    setIsEditing(false);
  };

  const handleToggleStar = (id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, starred: !p.starred } : p)),
    );
  };

  const handleCreateIssue = (page: ProjectDocPage) => {
    const detail: IssueDetailData = {
      id: `item-${crypto.randomUUID()}`,
      key: `LP-${Math.floor(20 + Math.random() * 70)}`,
      title: `Follow up: ${page.title}`,
      description: page.content,
      status: "TO DO",
      assignee: "Sam Lee",
      reporter: "Sam Lee",
      priority: "Medium",
      labels: ["from-page"],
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
          summary: `created from page "${page.title}"`,
        },
      ],
    };
    onCreateIssueFromPage("TODO", detail);
  };

  return (
    <div className="mt-4 grid flex-1 grid-cols-1 overflow-hidden rounded-[6px] border border-slate-200 bg-white lg:grid-cols-12">
      <div className="flex flex-col border-b border-slate-200 bg-[#FAFBFC] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
          <div className="flex items-center gap-1">
            {(["All", "Starred"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={cn(
                  "rounded-[3px] px-2 py-1 text-xs font-medium transition-colors",
                  filterMode === mode
                    ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                    : "text-slate-600 hover:bg-slate-200/60",
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleCreatePage}
            className="h-7 gap-1 rounded-[3px] bg-[#0052CC] px-2.5 text-xs font-medium text-white hover:bg-[#0747A6]"
          >
            <Plus className="h-3.5 w-3.5" />
            New page
          </Button>
        </div>

        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {visiblePages.map((page) => {
            const selected = activePage?.id === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => {
                  setSelectedId(page.id);
                  setIsEditing(false);
                }}
                className={cn(
                  "flex w-full items-start justify-between gap-2 px-3.5 py-3 text-left transition-colors",
                  selected ? "bg-[#E9F2FF]/70" : "hover:bg-slate-100/70",
                )}
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <FileText
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      selected ? "text-[#0052CC]" : "text-slate-500",
                    )}
                  />
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-[13px] font-medium",
                        selected
                          ? "font-semibold text-[#0052CC]"
                          : "text-slate-800",
                      )}
                    >
                      {page.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Edited {page.updatedAgo}
                    </p>
                  </div>
                </div>

                {page.starred && (
                  <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-[#FFAB00] text-[#FFAB00]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-w-0 flex-col overflow-y-auto p-6 lg:col-span-8">
        {activePage ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700 capitalize">
                  {projectTitle}
                </span>
                <span>/</span>
                <span>Pages</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleStar(activePage.id)}
                  className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      activePage.starred
                        ? "fill-[#FFAB00] text-[#FFAB00]"
                        : "text-slate-400",
                    )}
                  />
                </Button>

                {isEditing ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveEdit}
                    className="h-8 gap-1 rounded-[3px] bg-[#0052CC] px-3 text-xs font-semibold text-white hover:bg-[#0747A6]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save page
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartEdit(activePage)}
                    className="h-8 gap-1 rounded-[3px] border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                )}

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCreateIssue(activePage)}
                  className="h-8 gap-1 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-medium text-slate-700 hover:bg-slate-200/80"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#0052CC]" />
                  Create issue
                </Button>
              </div>
            </div>

            {isEditing ? (
              <div className="mt-4 flex flex-1 flex-col gap-3">
                <Input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="h-10 text-lg font-semibold text-slate-900"
                />
                <textarea
                  rows={12}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full flex-1 rounded-[4px] border border-slate-300 p-3 text-[13px] leading-relaxed text-slate-800 focus:border-[#2684FF] focus:outline-none"
                />
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {activePage.title}
                </h2>

                <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="bg-slate-900 text-[9px] font-semibold text-white">
                      {activePage.authorInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span>{activePage.authorName}</span>
                  <span>·</span>
                  <span>Updated {activePage.updatedAgo}</span>
                </div>

                <div className="mt-5 whitespace-pre-line text-[14px] leading-relaxed text-slate-700">
                  {activePage.content}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-slate-700">
              No matching pages found
            </p>
            <Button
              type="button"
              onClick={handleCreatePage}
              className="mt-3 h-8 rounded-[3px] bg-[#0052CC] px-3 text-xs text-white"
            >
              Create a page
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
