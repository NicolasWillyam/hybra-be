"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, Kanban, Plus, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { container } from "@/infrastructure/config/container";
import { ApiError } from "@/infrastructure/http/http-client";
import type { Project } from "@/domain/entities/project.entity";

interface BoardRecord {
  id: string;
  projectId: string;
  name: string;
  type: "KANBAN" | "SCRUM";
  isDefault: boolean;
}

interface BoardColumnRecord {
  id: string;
  boardId: string;
  name: string;
  statusId: string;
  position: number;
}

interface ProjectStatus {
  id: string;
  name: string;
  category: "TO_DO" | "IN_PROGRESS" | "DONE";
  position: number;
  isInitial: boolean;
  isFinal: boolean;
}

interface IssueRecord {
  id: string;
  projectId: string;
  issueKey: string;
  summary: string;
  description?: string | null;
  statusId: string;
  statusCategory: ProjectStatus["category"];
  priorityId: string;
  assigneeId?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface IssueListPage {
  items: IssueRecord[];
  total: number;
}

function expectArray<T>(value: unknown, label: string): T[] {
  if (!Array.isArray(value)) throw new Error(`The API returned an invalid ${label} response.`);
  return value as T[];
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.status === 403) {
    return "You do not have permission to make this change in the Project.";
  }
  if (error instanceof ApiError && error.status === 404) {
    return "This Project or Board is no longer available. Refresh to check its current state.";
  }
  return fallback;
}

export function ProjectBoardView() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
  const [board, setBoard] = useState<BoardRecord | null>(null);
  const [columns, setColumns] = useState<BoardColumnRecord[]>([]);
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [issues, setIssues] = useState<IssueRecord[]>([]);
  const [totalIssues, setTotalIssues] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingBoard, setIsCreatingBoard] = useState(false);
  const [isSavingIssue, setIsSavingIssue] = useState(false);
  const [pendingIssueId, setPendingIssueId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedStatusId, setSelectedStatusId] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [selectedIssue, setSelectedIssue] = useState<IssueRecord | null>(null);
  const [search, setSearch] = useState("");
  const loadVersion = useRef(0);

  const loadBoard = useCallback(async () => {
    const version = ++loadVersion.current;
    setIsLoading(true);
    setError(null);
    try {
      const [projectRecord, boardResponse, statusResponse] = await Promise.all([
        container.repositories.project.getProjectById(projectId),
        container.httpClient.get<unknown>(`/projects/${projectId}/boards`),
        container.httpClient.get<unknown>(`/projects/${projectId}/issue-statuses`),
      ]);
      const boardList = expectArray<BoardRecord>(boardResponse, "Board list");
      const statusList = expectArray<ProjectStatus>(statusResponse, "Issue status list");
      const selectedBoard = boardList.find((item) => item.isDefault) ?? boardList[0] ?? null;

      const issueItems: IssueRecord[] = [];
      let offset = 0;
      let total = Number.POSITIVE_INFINITY;
      while (offset < total) {
        const page = await container.httpClient.get<IssueListPage>(
          `/projects/${projectId}/issues`,
          { params: { offset, limit: 100, sort: "updatedAt", direction: "DESC" } },
        );
        if (!Array.isArray(page.items) || typeof page.total !== "number") {
          throw new Error("The API returned an invalid Issue list response.");
        }
        issueItems.push(...page.items);
        total = page.total;
        if (page.items.length === 0) break;
        offset += page.items.length;
      }

      const boardColumns = selectedBoard
        ? expectArray<BoardColumnRecord>(
            await container.httpClient.get<unknown>(`/boards/${selectedBoard.id}/columns`),
            "Board column list",
          ).sort((a, b) => a.position - b.position)
        : [];

      if (version !== loadVersion.current) return;

      setProject(projectRecord);
      setLoadedProjectId(projectId);
      setBoard(selectedBoard);
      setColumns(boardColumns);
      setStatuses(statusList.sort((a, b) => a.position - b.position));
      setIssues(issueItems);
      setTotalIssues(total);
      setSelectedStatusId(statusList.find((status) => status.isInitial)?.id || statusList[0]?.id || "");
    } catch (cause) {
      if (version === loadVersion.current) {
        setError(getErrorMessage(cause, "The Board could not be loaded. Check your connection and retry."));
      }
    } finally {
      if (version === loadVersion.current) setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void Promise.resolve().then(loadBoard);
  }, [loadBoard]);

  const filteredIssues = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return issues;
    return issues.filter((issue) => `${issue.issueKey} ${issue.summary}`.toLowerCase().includes(query));
  }, [issues, search]);

  const createBoard = async () => {
    if (!project) return;
    setIsCreatingBoard(true);
    setError(null);
    try {
      const created = await container.httpClient.post<BoardRecord>(
        `/projects/${projectId}/boards`,
        { name: `${project.name} Board`, type: "KANBAN", isDefault: true },
      );
      for (const [position, status] of statuses.entries()) {
        await container.httpClient.post(`/boards/${created.id}/columns`, {
          name: status.name,
          statusId: status.id,
          position,
        });
      }
      await loadBoard();
    } catch (cause) {
      await loadBoard();
      setError(getErrorMessage(cause, "The Board could not be created. Retry or ask a Project administrator."));
    } finally {
      setIsCreatingBoard(false);
    }
  };

  const addMissingColumns = async () => {
    if (!board) return;
    setIsCreatingBoard(true);
    setError(null);
    try {
      const mappedStatusIds = new Set(columns.map((column) => column.statusId));
      const missingStatuses = statuses.filter((status) => !mappedStatusIds.has(status.id));
      for (const [index, status] of missingStatuses.entries()) {
        await container.httpClient.post(`/boards/${board.id}/columns`, {
          name: status.name,
          statusId: status.id,
          position: columns.length + index,
        });
      }
      await loadBoard();
    } catch (cause) {
      await loadBoard();
      setError(getErrorMessage(cause, "Board columns could not be configured. Retry the operation."));
    } finally {
      setIsCreatingBoard(false);
    }
  };

  const createIssue = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!summary.trim() || !selectedStatusId) return;
    setIsSavingIssue(true);
    setCreateError(null);
    try {
      await container.httpClient.post(`/projects/${projectId}/issues`, {
        summary: summary.trim(),
        description: description.trim() || undefined,
        statusId: selectedStatusId,
      });
      setSummary("");
      setDescription("");
      setCreateOpen(false);
      await loadBoard();
    } catch (cause) {
      setCreateError(getErrorMessage(cause, "The Issue could not be created. Check the fields and retry."));
    } finally {
      setIsSavingIssue(false);
    }
  };

  const transitionIssue = async (issueId: string, statusId: string) => {
    setPendingIssueId(issueId);
    setError(null);
    try {
      await container.httpClient.post(`/issues/${issueId}/transition`, { statusId });
      await loadBoard();
    } catch (cause) {
      setError(getErrorMessage(cause, "The Issue status could not be updated. Retry the change."));
    } finally {
      setPendingIssueId(null);
    }
  };

  if (isLoading && loadedProjectId !== projectId) {
    return <div role="status" className="flex flex-1 items-center justify-center p-8 text-sm text-slate-500">Loading Project Board…</div>;
  }

  if (loadedProjectId !== projectId && error) {
    return <section className="m-6 flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 p-8 text-center"><AlertCircle className="h-8 w-8 text-amber-600" /><h1 className="font-semibold text-slate-900">Project data is unavailable</h1><p role="alert" className="max-w-md text-sm text-slate-600">{error}</p><Button variant="outline" onClick={() => void loadBoard()}><RefreshCw className="h-4 w-4" />Retry</Button></section>;
  }

  if (loadedProjectId !== projectId || !project) return null;

  const missingStatuses = statuses.filter((status) => !columns.some((column) => column.statusId === status.id));

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-subtle text-brand"><Kanban className="h-5 w-5" /></span>
          <div className="min-w-0"><p className="text-xs text-slate-500">{project.key}</p><h1 className="truncate text-lg font-semibold text-slate-900">{board?.name ?? `${project.name} Board`}</h1></div>
          <Badge variant="secondary">{board?.type ?? "KANBAN"}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Input aria-label="Search Issues" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Issues" className="w-52" />
          <Button variant="outline" onClick={() => void loadBoard()} disabled={isLoading} aria-label="Refresh Board"><RefreshCw className="h-4 w-4" /></Button>
          <Button onClick={() => setCreateOpen(true)} disabled={statuses.length === 0}><Plus className="h-4 w-4" />Create Issue</Button>
        </div>
      </header>

      {error && <div role="alert" className="mx-6 mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
      {board && missingStatuses.length > 0 && <div className="mx-6 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><span>{columns.length === 0 ? "This Board has no columns mapped to Project statuses." : `${missingStatuses.length} Project status${missingStatuses.length === 1 ? " is" : "es are"} not mapped to this Board.`}</span><Button size="sm" variant="outline" onClick={() => void addMissingColumns()} disabled={isCreatingBoard}>{isCreatingBoard ? "Configuring…" : "Add missing status columns"}</Button></div>}

      {!board ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <Kanban className="mb-4 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900">No Board is configured</h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600">Issues can be viewed and managed on a Board after a Project administrator creates one. This action creates a Kanban Board and maps the Project&apos;s current statuses to columns.</p>
          <Button className="mt-5" onClick={() => void createBoard()} disabled={isCreatingBoard || statuses.length === 0}>{isCreatingBoard ? "Creating Board…" : "Create Kanban Board"}</Button>
          {statuses.length === 0 && <p className="mt-3 text-xs text-slate-500">Project statuses could not be loaded; refresh before creating a Board.</p>}
          {totalIssues > 0 && <p className="mt-4 text-sm text-slate-500">{totalIssues} persisted Issue{totalIssues === 1 ? "" : "s"} in this Project.</p>}
        </div>
      ) : columns.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-600">Configure status columns to show Issues on this Board.</div>
      ) : (
        <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto p-6">
          {columns.map((column) => {
            const status = statuses.find((item) => item.id === column.statusId);
            const columnIssues = filteredIssues.filter((issue) => issue.statusId === column.statusId);
            return (
              <section key={column.id} aria-label={`${column.name}, ${columnIssues.length} Issues`} className="flex w-[300px] shrink-0 flex-col rounded-lg bg-slate-50">
                <header className="flex items-center justify-between border-b border-slate-200 px-3 py-3"><div className="flex min-w-0 items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${status?.category === "DONE" ? "bg-emerald-600" : status?.category === "IN_PROGRESS" ? "bg-blue-600" : "bg-slate-400"}`} /><h2 className="truncate text-xs font-semibold tracking-wide text-slate-700 uppercase">{column.name}</h2></div><Badge variant="secondary">{columnIssues.length}</Badge></header>
                <div className="flex-1 space-y-2 overflow-y-auto p-2">
                  {columnIssues.map((issue) => (
                    <article key={issue.id} className="rounded-md border border-slate-200 bg-white p-3 shadow-xs">
                      <button type="button" onClick={() => setSelectedIssue(issue)} className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="text-[11px] font-medium text-slate-500">{issue.issueKey}</span><span className="mt-1 block text-sm font-medium text-slate-900">{issue.summary}</span>{issue.description && <span className="mt-1 line-clamp-2 block text-xs text-slate-600">{issue.description}</span>}</button>
                      <label className="mt-3 block text-[11px] font-medium text-slate-500" htmlFor={`status-${issue.id}`}>Status</label>
                      <select id={`status-${issue.id}`} value={issue.statusId} disabled={pendingIssueId === issue.id} onChange={(event) => void transitionIssue(issue.id, event.target.value)} className="mt-1 h-8 w-full rounded border border-slate-200 bg-white px-2 text-xs text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {statuses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </article>
                  ))}
                  {columnIssues.length === 0 && <p className="px-2 py-6 text-center text-xs text-slate-500">No Issues in this status.</p>}
                </div>
                <Button variant="ghost" size="sm" className="m-2 justify-start" onClick={() => { setSelectedStatusId(column.statusId); setCreateOpen(true); }}><Plus className="h-4 w-4" />Create Issue</Button>
              </section>
            );
          })}
          {filteredIssues.some((issue) => !columns.some((column) => column.statusId === issue.statusId)) && <section aria-label="Unmapped Issues" className="w-[300px] shrink-0 rounded-lg border border-dashed border-amber-300 p-4"><h2 className="text-sm font-semibold text-slate-900">Unmapped Issues</h2><p className="mt-1 text-xs text-slate-600">These Issues use a status that has no column on this Board.</p><div className="mt-3 space-y-2">{filteredIssues.filter((issue) => !columns.some((column) => column.statusId === issue.statusId)).map((issue) => <button key={issue.id} type="button" onClick={() => setSelectedIssue(issue)} className="block w-full rounded border border-slate-200 bg-white p-3 text-left"><span className="text-[11px] text-slate-500">{issue.issueKey}</span><span className="mt-1 block text-sm text-slate-900">{issue.summary}</span></button>)}</div></section>}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={(open) => { setCreateOpen(open); if (open) setCreateError(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Issue</DialogTitle><DialogDescription>Add an Issue to {project.name}. It will be saved to this Project.</DialogDescription></DialogHeader>
          <form id="create-issue-form" onSubmit={createIssue} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Summary<Input autoFocus maxLength={255} required value={summary} onChange={(event) => setSummary(event.target.value)} /></label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Description<textarea maxLength={20000} value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Status<select value={selectedStatusId} onChange={(event) => setSelectedStatusId(event.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{statuses.map((status) => <option key={status.id} value={status.id}>{status.name}</option>)}</select></label>
            {createError && <p role="alert" className="text-sm text-red-700">{createError}</p>}
          </form>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit" form="create-issue-form" disabled={isSavingIssue || !summary.trim()}>{isSavingIssue ? "Creating…" : "Create Issue"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selectedIssue)} onOpenChange={(open) => { if (!open) setSelectedIssue(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{selectedIssue?.issueKey}</DialogTitle><DialogDescription>Issue details loaded from the Project API.</DialogDescription></DialogHeader>
          <div className="space-y-3"><h2 className="font-medium text-slate-900">{selectedIssue?.summary}</h2><p className="whitespace-pre-wrap text-sm text-slate-700">{selectedIssue?.description || "No description provided."}</p><p className="text-xs text-slate-500">{statuses.find((status) => status.id === selectedIssue?.statusId)?.name ?? "Status unavailable"}</p></div>
          <DialogFooter><Button variant="outline" onClick={() => setSelectedIssue(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
