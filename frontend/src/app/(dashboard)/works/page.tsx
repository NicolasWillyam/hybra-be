"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CheckSquare,
  FolderKanban,
  Star,
  ListFilter,
  LayoutDashboard,
  Truck,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ActivityWorkItem, YourWorkOverview } from "@/domain/work/your-work";
import {
  GetYourWorkOverviewUseCase,
  ToggleStarredItemUseCase,
} from "@/application/work/your-work.use-cases";
import { InMemoryYourWorkRepository } from "@/infrastructure/work/in-memory-your-work.repository";
import { cn } from "@/lib/utils";

type WorkTabKey = "worked-on" | "viewed" | "assigned" | "starred";

export default function WorksPage() {
  const useCases = useMemo(() => {
    const repo = new InMemoryYourWorkRepository();
    return {
      getOverview: new GetYourWorkOverviewUseCase(repo),
      toggleStar: new ToggleStarredItemUseCase(repo),
    };
  }, []);

  const [overview, setOverview] = useState<YourWorkOverview | null>(null);
  const [activeTab, setActiveTab] = useState<WorkTabKey>("worked-on");
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  useEffect(() => {
    useCases.getOverview.execute().then(setOverview);
  }, [useCases]);

  const handleToggleStar = async (id: string) => {
    await useCases.toggleStar.execute(id);
    const updated = await useCases.getOverview.execute();
    setOverview(updated);
  };

  if (!overview) {
    return (
      <div className="flex flex-1 items-center justify-center bg-white p-8 text-sm text-slate-500">
        Loading your work...
      </div>
    );
  }

  const displayedProjects = simulateEmpty
    ? overview.recentProjects.slice(0, 1)
    : overview.recentProjects;

  const displayedWorkedOn = simulateEmpty ? [] : overview.workedOn;

  const tabItems: {
    value: WorkTabKey;
    label: string;
    count?: number;
  }[] = [
    { value: "worked-on", label: "Worked on" },
    { value: "viewed", label: "Viewed" },
    {
      value: "assigned",
      label: "Assigned to me",
      count: overview.assignedToMe.length,
    },
    { value: "starred", label: "Starred" },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="mx-auto max-w-[1320px] px-8 pt-7 pb-12">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Your work
          </h1>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setSimulateEmpty((prev) => !prev)}
            className="h-7 text-xs text-slate-600"
          >
            {simulateEmpty ? "Show sample data" : "Preview empty state"}
          </Button>
        </div>

        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">
              Recent projects
            </h2>
            <Link
              href="/projects"
              className="text-[13px] font-medium text-[#0052CC] hover:underline"
            >
              View all projects
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {displayedProjects.map((project) => (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[4px] border border-slate-200 bg-white shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div
                  className={cn(
                    "absolute top-0 bottom-0 left-0 w-5",
                    project.accentColor,
                  )}
                />

                <div className="pt-3.5 pr-4 pb-3 pl-8">
                  <Link
                    href={`/projects/${project.id}/board`}
                    className="flex items-start gap-2.5"
                  >
                    <span
                      className={cn(
                        "z-10 mt-0.5 -ml-5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-xs shadow-2xs",
                        project.iconBg,
                      )}
                    >
                      {project.iconEmoji}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-slate-900 group-hover:text-[#0052CC]">
                        {project.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {project.type}
                      </p>
                    </div>
                  </Link>

                  <div className="mt-3.5 space-y-1.5 pl-1">
                    <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Quick links
                    </p>

                    <Link
                      href={`/projects/${project.id}/list`}
                      className="flex items-center justify-between rounded px-1.5 py-1 text-xs text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <span>My open issues</span>
                      <Badge
                        variant="secondary"
                        className="h-4 min-w-5 justify-center rounded-full bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600"
                      >
                        {project.openIssuesCount}
                      </Badge>
                    </Link>

                    <Link
                      href={`/projects/${project.id}/list`}
                      className="block rounded px-1.5 py-1 text-xs text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      Done issues
                    </Link>
                  </div>
                </div>

                <div className="border-t border-slate-100 py-1.5 pr-3 pl-9">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <span>
                          {project.boardsCount}{" "}
                          {project.boardsCount === 1 ? "board" : "boards"}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-44">
                      <DropdownMenuItem asChild>
                        <Link href={`/projects/${project.id}/board`}>
                          {project.name} board
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as WorkTabKey)}
          className="mt-7"
        >
          <TabsList className="h-auto w-full justify-start gap-7 rounded-none border-b border-slate-200 bg-transparent p-0">
            {tabItems.map((tab) => {
              const isSelected = activeTab === tab.value;

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    "relative inline-flex items-center gap-2 rounded-none border-0 bg-transparent px-0 pt-1 pb-2.5 text-[14px] font-medium shadow-none transition-colors hover:text-slate-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none",
                    isSelected ? "text-[#0052CC]" : "text-slate-600",
                  )}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={cn(
                        "inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full px-1.5 text-[12px] font-medium transition-colors",
                        isSelected
                          ? "bg-[#DEEBFF] text-[#0052CC]"
                          : "bg-[#EBECF0] text-slate-700",
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                  <span
                    className={cn(
                      "pointer-events-none absolute right-0 -bottom-[1px] left-0 h-[2px] bg-[#0052CC] transition-transform duration-200",
                      isSelected ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent
            value="worked-on"
            className="animate-in fade-in-0 mt-4 duration-150"
          >
            {displayedWorkedOn.length === 0 ? (
              <EmptyWorkState
                title="You haven't worked on anything yet"
                description="In this page, you'll find your worked on issues. Get started by finding the project your team is working on."
              />
            ) : (
              <GroupedActivityList items={displayedWorkedOn} showActor />
            )}
          </TabsContent>

          <TabsContent
            value="viewed"
            className="animate-in fade-in-0 mt-4 duration-150"
          >
            {overview.viewed.length === 0 ? (
              <EmptyWorkState
                title="No recently viewed items"
                description="Issues and projects you open will appear here for quick access."
              />
            ) : (
              <GroupedActivityList items={overview.viewed} />
            )}
          </TabsContent>

          <TabsContent
            value="assigned"
            className="animate-in fade-in-0 mt-4 duration-150"
          >
            {overview.assignedToMe.length === 0 ? (
              <EmptyWorkState
                title="You have no open issues assigned to you"
                description="Issues assigned to you across your projects will be listed here."
              />
            ) : (
              <GroupedActivityList items={overview.assignedToMe} />
            )}
          </TabsContent>

          <TabsContent
            value="starred"
            className="animate-in fade-in-0 mt-3 duration-150"
          >
            <div className="divide-y divide-slate-100">
              {overview.starred.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-[4px] px-2 py-2.5 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStar(item.id)}
                      className="rounded p-1 transition-transform hover:scale-110"
                      aria-label="Toggle star"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4 transition-colors",
                          item.starred
                            ? "fill-[#FFAB00] text-[#FFAB00]"
                            : "text-slate-300 hover:text-slate-400",
                        )}
                      />
                    </button>

                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-[4px]",
                        item.iconBg,
                      )}
                    >
                      {item.category === "Filter" && (
                        <ListFilter className="h-3.5 w-3.5" />
                      )}
                      {item.category === "Dashboard" && (
                        <LayoutDashboard className="h-3.5 w-3.5" />
                      )}
                      {item.category === "Team-managed business" && (
                        <FolderKanban className="h-3.5 w-3.5" />
                      )}
                    </span>

                    <Link href={item.href} className="group/link flex flex-col">
                      <span className="text-[13px] font-medium text-slate-900 group-hover/link:text-[#0052CC]">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {item.category}
                      </span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function GroupedActivityList({
  items,
  showActor = false,
}: {
  items: ActivityWorkItem[];
  showActor?: boolean;
}) {
  const groups: ("TODAY" | "Yesterday")[] = ["TODAY", "Yesterday"];

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const groupItems = items.filter((item) => item.group === group);
        if (groupItems.length === 0) return null;

        return (
          <div key={group}>
            <h3 className="mb-2 text-[11px] font-bold tracking-wider text-slate-500">
              {group}
            </h3>

            <div className="space-y-0.5">
              {groupItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/projects/${item.projectId}/board`}
                  className="group flex items-center justify-between rounded-[4px] px-2 py-2 transition-colors hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.kind === "issue" ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[#4C9AFF] text-white">
                        <CheckSquare className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-indigo-100 text-indigo-600">
                        <FolderKanban className="h-3.5 w-3.5" />
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-900 group-hover:text-[#0052CC]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {showActor && item.actionLabel && (
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-slate-500">
                        {item.actionLabel}
                      </span>
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="bg-emerald-600 text-[10px] font-semibold text-white">
                          {item.actorInitials ?? "SL"}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmptyWorkState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-20 w-24 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
        <Truck className="h-11 w-11 stroke-[1.75]" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-slate-600">
        {description}
      </p>
      <Button
        asChild
        className="mt-5 h-8 rounded-[3px] bg-[#0052CC] px-3.5 text-[13px] font-medium text-white hover:bg-[#0747A6]"
      >
        <Link href="/projects">View all projects</Link>
      </Button>
    </div>
  );
}
