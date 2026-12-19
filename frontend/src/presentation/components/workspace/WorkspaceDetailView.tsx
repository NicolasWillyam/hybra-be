"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArrowLeft, Building2, Settings2, Users } from "lucide-react";
import type { Workspace } from "@/domain/entities/workspace.entity";
import { container } from "@/infrastructure/config/container";
import { workspaceErrorMessage } from "@/infrastructure/http/workspace-error-message";
import { useWorkspaceContext } from "@/presentation/providers/WorkspaceProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  WorkspaceErrorState,
  WorkspaceLoadingState,
  WorkspaceProjectScopeNotice,
} from "@/presentation/components/workspace/WorkspaceFeedback";

function formatDate(value?: string): string {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function WorkspaceDetailView({
  workspaceId,
  mode,
}: {
  workspaceId: string;
  mode: "overview" | "settings";
}) {
  const router = useRouter();
  const { updateWorkspace, archiveWorkspace } = useWorkspaceContext();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loadedWorkspaceId, setLoadedWorkspaceId] = useState("");
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);
  const [failedWorkspaceId, setFailedWorkspaceId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [name, setName] = useState("");
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  useEffect(() => {
    let active = true;
    void container.useCases.getWorkspace
      .execute(workspaceId)
      .then((result) => {
        if (!active) return;
        setWorkspace(result);
        setLoadedWorkspaceId(workspaceId);
        setName(result.name);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadErrorMessage(workspaceErrorMessage(error, "Workspace could not be loaded."));
          setFailedWorkspaceId(workspaceId);
        }
      });
    return () => {
      active = false;
    };
  }, [workspaceId, reloadKey]);

  const currentWorkspace = loadedWorkspaceId === workspaceId ? workspace : null;
  const loadError = failedWorkspaceId === workspaceId ? loadErrorMessage : null;
  const isLoading = currentWorkspace === null && loadError === null;
  const isArchived = currentWorkspace?.status === "ARCHIVED";

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = name.trim();
    if (!currentWorkspace || isSaving || nextName.length < 2 || nextName.length > 120) return;

    setMutationError(null);
    setSuccessMessage(null);
    setIsSaving(true);
    try {
      const updated = await updateWorkspace(currentWorkspace.id, nextName);
      setWorkspace(updated);
      setName(updated.name);
      setSuccessMessage("Workspace settings saved.");
    } catch (error) {
      setMutationError(workspaceErrorMessage(error, "Workspace settings could not be saved."));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleArchive() {
    if (!currentWorkspace || isArchiving) return;
    setMutationError(null);
    setSuccessMessage(null);
    setIsArchiving(true);
    try {
      await archiveWorkspace(currentWorkspace.id);
      setConfirmArchive(false);
      setSuccessMessage("Workspace archived.");
      setReloadKey((key) => key + 1);
      router.push("/workspaces");
    } catch (error) {
      setMutationError(workspaceErrorMessage(error, "Workspace could not be archived."));
    } finally {
      setIsArchiving(false);
    }
  }

  if (isLoading) return <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:px-8"><WorkspaceLoadingState /></div>;
  if (loadError || !currentWorkspace) {
    return (
      <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:px-8">
        <WorkspaceErrorState
          message={loadError ?? "Workspace could not be loaded."}
          onRetry={() => {
            setFailedWorkspaceId("");
            setReloadKey((key) => key + 1);
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-y-auto px-5 py-7 sm:px-8">
      <Link href="/workspaces" className="inline-flex w-fit items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Workspaces
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {mode === "settings" ? "Workspace settings" : "Workspace overview"}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{currentWorkspace.name}</h1>
            <p className="mt-1 text-sm text-slate-600">{currentWorkspace.slug}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isArchived ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-700"}`}>
            {isArchived ? "Archived" : "Active"}
          </span>
          {mode === "overview" ? (
            <Link href={`/workspaces/${currentWorkspace.id}/settings`} className={buttonVariants({ variant: "outline" })}>
              <Settings2 className="h-4 w-4" /> Settings
            </Link>
          ) : (
            <Button type="button" variant="outline" onClick={() => router.push(`/workspaces/${currentWorkspace.id}`)}>
              <ArrowLeft className="h-4 w-4" /> Overview
            </Button>
          )}
        </div>
      </div>

      {mutationError ? <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{mutationError}</div> : null}
      {successMessage ? <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{successMessage}</div> : null}

      {mode === "overview" ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)]">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Workspace details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-xs font-medium text-slate-500">Workspace name</dt><dd className="mt-1 text-sm text-slate-900">{currentWorkspace.name}</dd></div>
              <div><dt className="text-xs font-medium text-slate-500">Slug</dt><dd className="mt-1 text-sm text-slate-900">{currentWorkspace.slug}</dd></div>
              <div><dt className="text-xs font-medium text-slate-500">Status</dt><dd className="mt-1 text-sm text-slate-900">{currentWorkspace.status}</dd></div>
              <div><dt className="text-xs font-medium text-slate-500">Created</dt><dd className="mt-1 text-sm text-slate-900">{formatDate(currentWorkspace.createdAt)}</dd></div>
            </dl>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">People</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Workspace roles and member lists are not returned by the available workspace HTTP endpoints.
            </p>
            <p className="mt-2 text-xs text-amber-800">Member management is unavailable until its backend controller and API contract are exposed.</p>
          </section>
          <div className="lg:col-span-2"><WorkspaceProjectScopeNotice /></div>
        </div>
      ) : (
        <div className="mt-6 max-w-2xl space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">General</h2>
            <p className="mt-1 text-sm text-slate-600">The backend permits workspace owners and admins to rename active workspaces.</p>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <label className="block text-sm font-medium text-slate-800">
                Workspace name
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                  disabled={isArchived || isSaving}
                  className="mt-1.5"
                />
              </label>
              <Button type="submit" disabled={isArchived || isSaving || name.trim().length < 2 || name.trim() === currentWorkspace.name}>
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </section>

          <section className="rounded-lg border border-red-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <Archive className="mt-0.5 h-4 w-4 text-red-700" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Archive workspace</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Archiving is allowed for the workspace owner only. The backend prevents changes to archived workspaces.
                </p>
                {confirmArchive ? (
                  <div role="alert" className="mt-4 rounded-md bg-red-50 p-3">
                    <p className="text-sm font-medium text-red-900">Archive “{currentWorkspace.name}”?</p>
                    <p className="mt-1 text-xs text-red-800">This workspace will no longer be active. The API does not expose a restore operation.</p>
                    <div className="mt-3 flex gap-2">
                      <Button type="button" variant="destructive" onClick={() => void handleArchive()} disabled={isArchiving || isArchived}>
                        {isArchiving ? "Archiving..." : "Confirm archive"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setConfirmArchive(false)} disabled={isArchiving}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="destructive" className="mt-4" onClick={() => setConfirmArchive(true)} disabled={isArchived}>
                    Archive workspace
                  </Button>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Members</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Member use cases and DTOs exist in backend source, but no workspace-member HTTP routes are registered. The frontend cannot safely list, invite, change, or remove members.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
