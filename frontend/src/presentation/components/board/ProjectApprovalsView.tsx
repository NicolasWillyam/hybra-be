"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  CheckSquare,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { IssueDetailData } from "@/presentation/components/board/IssueDetailModal";

export type ApprovalDecision = "Pending" | "Approved" | "Declined";

interface ProjectApprovalsViewProps {
  issues: IssueDetailData[];
  searchQuery?: string;
  onSelectIssue: (issueId: string) => void;
}

export function ProjectApprovalsView({
  issues,
  searchQuery = "",
  onSelectIssue,
}: ProjectApprovalsViewProps) {
  const [filter, setFilter] = useState<"All" | ApprovalDecision>("Pending");
  const [decisions, setDecisions] = useState<Record<string, ApprovalDecision>>(
    {},
  );

  const itemsWithDecision = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues
      .filter(
        (i) =>
          !q ||
          i.title.toLowerCase().includes(q) ||
          i.key.toLowerCase().includes(q),
      )
      .map((issue, idx) => {
        const defaultDecision: ApprovalDecision =
          idx === 0 ? "Approved" : "Pending";
        const decision = decisions[issue.id] ?? defaultDecision;
        return { issue, decision };
      });
  }, [issues, searchQuery, decisions]);

  const visibleItems = itemsWithDecision.filter((item) =>
    filter === "All" ? true : item.decision === filter,
  );

  const counts = {
    Pending: itemsWithDecision.filter((i) => i.decision === "Pending").length,
    Approved: itemsWithDecision.filter((i) => i.decision === "Approved").length,
    Declined: itemsWithDecision.filter((i) => i.decision === "Declined").length,
    All: itemsWithDecision.length,
  };

  return (
    <div className="mt-4 flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-1.5">
          {(["Pending", "Approved", "Declined", "All"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                    : "bg-[#F1F2F4] text-slate-700 hover:bg-slate-200/80",
                )}
              >
                <span>{tab}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[11px]",
                    active
                      ? "bg-[#0052CC] text-white"
                      : "bg-slate-200 text-slate-700",
                  )}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[6px] border border-slate-200 bg-[#FAFBFC] py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#0052CC]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            No {filter.toLowerCase()} approvals
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Work items requiring sign-off from reviewers will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-[6px] border border-slate-200 bg-white">
          {visibleItems.map(({ issue, decision }) => (
            <div
              key={issue.id}
              onClick={() => onSelectIssue(issue.id)}
              className="flex cursor-pointer flex-wrap items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-slate-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-[#4C9AFF] text-white">
                  <CheckSquare className="h-3.5 w-3.5" />
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0052CC]">
                      {issue.key}
                    </span>
                    <span className="truncate text-[14px] font-medium text-slate-900">
                      {issue.title}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <span>Requested by {issue.reporter}</span>
                    <span>·</span>
                    <span>Approver: Sam Lee</span>
                  </div>
                </div>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex shrink-0 items-center gap-2.5"
              >
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="bg-slate-900 text-[10px] font-semibold text-white">
                    SL
                  </AvatarFallback>
                </Avatar>

                {decision === "Pending" ? (
                  <>
                    <Badge
                      variant="secondary"
                      className="gap-1 rounded-[3px] bg-amber-50 text-amber-700"
                    >
                      <Clock className="h-3 w-3" />
                      Pending
                    </Badge>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        setDecisions((prev) => ({
                          ...prev,
                          [issue.id]: "Approved",
                        }))
                      }
                      className="h-7 rounded-[3px] bg-[#0052CC] px-2.5 text-xs font-medium text-white hover:bg-[#0747A6]"
                    >
                      Approve
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDecisions((prev) => ({
                          ...prev,
                          [issue.id]: "Declined",
                        }))
                      }
                      className="h-7 rounded-[3px] border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Decline
                    </Button>
                  </>
                ) : decision === "Approved" ? (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-[3px] bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approved
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-[3px] bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Declined
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
