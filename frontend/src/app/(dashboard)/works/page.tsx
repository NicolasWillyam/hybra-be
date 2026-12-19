"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckSquare, FolderKanban, History, Star } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { container } from "@/infrastructure/config/container";
import { ApiError } from "@/infrastructure/http/http-client";
import { useAuth } from "@/presentation/hooks/useAuth";

interface ProjectItem {
  id: string;
  key: string;
  name: string;
  projectTypeKey?: string;
}

interface IssueItem {
  id: string;
  issueKey: string;
  summary: string;
  statusCategory: string;
}

interface WorkItem {
  id: string;
  projectId: string;
  projectName: string;
  issueKey: string;
  summary: string;
}

async function listAssignedIssues(projectId: string, userId: string) {
  const items: IssueItem[] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;

  while (offset < total) {
    const page = await container.httpClient.get<{
      items: IssueItem[];
      total: number;
    }>(`/projects/${projectId}/issues`, {
      params: { offset, limit: 100, assigneeId: userId, sort: "updatedAt", direction: "DESC" },
    });
    items.push(...page.items);
    total = page.total;
    if (page.items.length === 0) break;
    offset += page.items.length;
  }

  return items;
}

type WorkTab = "assigned" | "worked-on" | "viewed" | "starred";

export default function WorksPage() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [assignedIssues, setAssignedIssues] = useState<WorkItem[]>([]);
  const [activeTab, setActiveTab] = useState<WorkTab>("assigned");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWork = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const projectItems: ProjectItem[] = [];
      let offset = 0;
      let total = Number.POSITIVE_INFINITY;

      while (offset < total) {
        const page = await container.useCases.getProjects.execute({ offset, limit: 100 });
        projectItems.push(...page.items);
        total = page.total;
        if (page.items.length === 0) break;
        offset += page.items.length;
      }

      const issueGroups = await Promise.all(
        projectItems.map(async (project) => {
          const items = await listAssignedIssues(project.id, userId);
          return items
            .filter((issue) => issue.statusCategory !== "DONE")
            .map((issue) => ({
              id: issue.id,
              projectId: project.id,
              projectName: project.name,
              issueKey: issue.issueKey,
              summary: issue.summary,
            }));
        }),
      );

      setProjects(projectItems);
      setAssignedIssues(issueGroups.flat());
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 403) {
        setError("You do not have access to some project data. Refresh your workspace access and try again.");
      } else {
        setError("Your work could not be loaded. Check your connection and retry.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void Promise.resolve().then(loadWork);
  }, [isAuthenticated, userId, loadWork]);

  const tabs: { value: WorkTab; label: string; count?: number }[] = [
    { value: "assigned", label: "Assigned to me", count: assignedIssues.length },
    { value: "worked-on", label: "Worked on" },
    { value: "viewed", label: "Viewed" },
    { value: "starred", label: "Starred" },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="mx-auto max-w-[1320px] px-8 pt-7 pb-12">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Your work</h1>
            <p className="mt-1 text-sm text-slate-500">Projects and issues you can access.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadWork()} disabled={isLoading}>
            Refresh
          </Button>
        </div>

        {error && (
          <div role="alert" className="mt-5 flex items-center justify-between rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void loadWork()}>Retry</Button>
          </div>
        )}

        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Projects</h2>
            <Link href="/projects" className="text-[13px] font-medium text-[#0052CC] hover:underline">View all projects</Link>
          </div>
          {isLoading ? (
            <div role="status" className="mt-3 rounded-md border border-slate-200 p-5 text-sm text-slate-500">Loading projects…</div>
          ) : projects.length === 0 ? (
            <div className="mt-3 rounded-md border border-dashed border-slate-300 p-6 text-sm text-slate-600">
              No projects are available in your workspaces yet. <Link href="/projects" className="font-medium text-[#0052CC] hover:underline">Browse projects</Link>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {projects.slice(0, 8).map((project) => (
                <Link key={project.id} href={`/projects/${project.id}/board`} className="flex min-w-0 items-center gap-3 rounded-md border border-slate-200 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-indigo-50 text-indigo-700"><FolderKanban className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-900">{project.name}</span>
                    <span className="block truncate text-xs text-slate-500">{project.key}{project.projectTypeKey ? ` · ${project.projectTypeKey}` : ""}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as WorkTab)} className="mt-7">
          <TabsList className="h-auto w-full justify-start gap-7 rounded-none border-b border-slate-200 bg-transparent p-0">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="relative inline-flex gap-2 rounded-none border-0 bg-transparent px-0 pt-1 pb-2.5 text-sm text-slate-600 shadow-none data-[state=active]:bg-transparent data-[state=active]:text-[#0052CC] data-[state=active]:shadow-none">
                {tab.label}
                {typeof tab.count === "number" && <Badge variant="secondary" className="h-[18px] min-w-5 justify-center rounded-full px-1.5 text-[11px]">{tab.count}</Badge>}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="assigned" className="mt-4">
            {isLoading ? (
              <div role="status" className="py-8 text-sm text-slate-500">Loading assigned issues…</div>
            ) : assignedIssues.length === 0 ? (
              <EmptyState icon={<CheckSquare className="h-8 w-8" />} title="No open issues assigned to you" description="Issues assigned to you across projects you can access will appear here." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {assignedIssues.map((issue) => (
                  <li key={issue.id}>
                    <Link href={`/projects/${issue.projectId}/board`} className="flex items-center gap-3 rounded px-2 py-3 hover:bg-slate-50">
                      <CheckSquare className="h-4 w-4 shrink-0 text-blue-600" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{issue.summary}</span>
                      <span className="shrink-0 text-xs text-slate-500">{issue.issueKey} · {issue.projectName}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
          <TabsContent value="worked-on" className="mt-4"><EmptyState icon={<History className="h-8 w-8" />} title="Activity history is unavailable" description="The backend does not currently provide a personal work activity feed." /></TabsContent>
          <TabsContent value="viewed" className="mt-4"><EmptyState icon={<History className="h-8 w-8" />} title="Recently viewed is unavailable" description="The backend does not currently store recently viewed projects or issues." /></TabsContent>
          <TabsContent value="starred" className="mt-4"><EmptyState icon={<Star className="h-8 w-8" />} title="Starred items are unavailable" description="The backend does not currently provide a saved items or favorites endpoint." /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">{icon}</div>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">{description}</p>
      <Link href="/projects" className="mt-5 inline-flex h-9 items-center justify-center rounded-md bg-[#0052CC] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0747A6]">Browse projects</Link>
    </div>
  );
}
