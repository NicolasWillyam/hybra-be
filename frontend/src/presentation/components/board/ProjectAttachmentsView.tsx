"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Paperclip,
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface ProjectAttachmentItem {
  id: string;
  fileName: string;
  sizeLabel: string;
  kind: "image" | "document";
  issueKey: string;
  issueId: string;
  uploadedBy: string;
  uploadedAgo: string;
  previewUrl?: string;
}

interface ProjectAttachmentsViewProps {
  searchQuery?: string;
  onOpenIssue: (issueId: string) => void;
}

const INITIAL_ATTACHMENTS: ProjectAttachmentItem[] = [
  {
    id: "att-1",
    fileName: "landing-wireframe-v2.png",
    sizeLabel: "1.4 MB",
    kind: "image",
    issueKey: "LP-1",
    issueId: "item-1",
    uploadedBy: "Sam Lee",
    uploadedAgo: "15 minutes ago",
  },
  {
    id: "att-2",
    fileName: "hero-ui-design-specs.fig.pdf",
    sizeLabel: "3.8 MB",
    kind: "document",
    issueKey: "LP-5",
    issueId: "item-5",
    uploadedBy: "Sam Lee",
    uploadedAgo: "1 hour ago",
  },
  {
    id: "att-3",
    fileName: "competitor-benchmark-oct.csv",
    sizeLabel: "420 KB",
    kind: "document",
    issueKey: "LP-3",
    issueId: "item-3",
    uploadedBy: "Sam Lee",
    uploadedAgo: "Yesterday",
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProjectAttachmentsView({
  searchQuery = "",
  onOpenIssue,
}: ProjectAttachmentsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [attachments, setAttachments] =
    useState<ProjectAttachmentItem[]>(INITIAL_ATTACHMENTS);
  const [filterKind, setFilterKind] = useState<"All" | "Images" | "Documents">(
    "All",
  );

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attachments.filter((item) => {
      if (filterKind === "Images" && item.kind !== "image") return false;
      if (filterKind === "Documents" && item.kind !== "document") return false;
      if (!q) return true;
      return (
        item.fileName.toLowerCase().includes(q) ||
        item.issueKey.toLowerCase().includes(q)
      );
    });
  }, [attachments, filterKind, searchQuery]);

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const uploaded: ProjectAttachmentItem[] = Array.from(files).map((file) => {
      const isImg = file.type.startsWith("image/");
      return {
        id: `att-${crypto.randomUUID()}`,
        fileName: file.name,
        sizeLabel: formatFileSize(file.size),
        kind: isImg ? "image" : "document",
        issueKey: "LP-5",
        issueId: "item-5",
        uploadedBy: "Sam Lee",
        uploadedAgo: "Just now",
        previewUrl: isImg ? URL.createObjectURL(file) : undefined,
      };
    });

    setAttachments((prev) => [...uploaded, ...prev]);
    e.target.value = "";
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mt-4 flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-1.5">
          {(["All", "Images", "Documents"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterKind(tab)}
              className={cn(
                "rounded-[3px] px-2.5 py-1.5 text-xs font-medium transition-colors",
                filterKind === tab
                  ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                  : "bg-[#F1F2F4] text-slate-700 hover:bg-slate-200/80",
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-8 gap-1.5 rounded-[3px] bg-[#0052CC] px-3 text-[13px] font-semibold text-white hover:bg-[#0747A6]"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload files
          </Button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[6px] border border-dashed border-slate-300 bg-[#FAFBFC] py-16 text-center">
          <Paperclip className="mb-2 h-7 w-7 text-slate-400" />
          <p className="text-sm font-medium text-slate-800">
            No attachments found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Upload files to attach them to project work items.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenIssue(item.issueId)}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[6px] border border-slate-200 bg-white shadow-2xs transition-all hover:border-slate-300 hover:shadow-sm"
            >
              <div>
                <div className="flex h-32 items-center justify-center overflow-hidden border-b border-slate-100 bg-[#FAFBFC]">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.fileName}
                      className="h-full w-full object-cover"
                    />
                  ) : item.kind === "image" ? (
                    <ImageIcon className="h-9 w-9 text-blue-400" />
                  ) : (
                    <FileText className="h-9 w-9 text-slate-400" />
                  )}
                </div>

                <div className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold text-slate-900 group-hover:text-[#0052CC]">
                      {item.fileName}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.id, e)}
                      aria-label="Remove attachment"
                      className="rounded p-1 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-1 text-[11px] text-slate-500">
                    {item.sizeLabel} · Added {item.uploadedAgo}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 px-3.5 py-2 text-xs">
                <span className="font-semibold text-[#0052CC]">
                  {item.issueKey}
                </span>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="bg-slate-900 text-[9px] font-semibold text-white">
                      SL
                    </AvatarFallback>
                  </Avatar>
                  <span>{item.uploadedBy}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
