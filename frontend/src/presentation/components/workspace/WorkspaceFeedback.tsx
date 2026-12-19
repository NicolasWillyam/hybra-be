import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export function WorkspaceLoadingState() {
  return (
    <div className="mt-6 space-y-3" role="status" aria-label="Loading workspaces">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-100/70"
        />
      ))}
    </div>
  );
}

export function WorkspaceErrorState({
  message,
  onRetry,
  isRetrying = false,
}: {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <div
      role="alert"
      className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <p>{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        disabled={isRetrying}
        className="mt-3"
      >
        {isRetrying ? "Retrying..." : "Retry"}
      </Button>
    </div>
  );
}

export function WorkspaceEmptyState() {
  return (
    <section className="mt-6 flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
        <FolderKanban className="h-6 w-6" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-slate-900">No workspaces yet</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600">
        You can create one Personal Workspace. Other workspace membership and invitation flows
        are not exposed by the current API.
      </p>
      <Link
        href="/workspaces/create"
        className={buttonVariants({ className: "mt-4" })}
      >
        Create Personal Workspace
      </Link>
    </section>
  );
}

export function WorkspaceProjectScopeNotice() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-semibold">Projects are not scoped to this workspace yet.</p>
      <p className="mt-1 text-amber-900">
        The backend Project DTO, entity, and list endpoint have no workspace association or filter,
        and project detail/mutation guards do not consistently check workspace or project membership.
        Project creation and project-specific views are paused until association and authorization
        are enforced by the backend.
      </p>
    </div>
  );
}
