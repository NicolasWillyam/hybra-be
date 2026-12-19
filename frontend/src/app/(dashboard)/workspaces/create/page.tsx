"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { workspaceErrorMessage } from "@/infrastructure/http/workspace-error-message";
import { useAuth } from "@/presentation/hooks/useAuth";
import { useWorkspaceContext } from "@/presentation/providers/WorkspaceProvider";

export default function CreateWorkspacePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { workspaces, createWorkspace } = useWorkspaceContext();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const alreadyOwnsWorkspace = workspaces.some((workspace) => workspace.ownerId === user?.id);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    if (isSubmitting || normalizedName.length < 2 || normalizedName.length > 120) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const workspace = await createWorkspace(normalizedName);
      router.push(`/workspaces/${workspace.id}`);
    } catch (submitError) {
      setError(workspaceErrorMessage(submitError, "Workspace creation failed. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-y-auto px-5 py-7 sm:px-8">
      <Link href="/workspaces" className="inline-flex w-fit items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Workspaces
      </Link>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <Building2 className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-slate-900">Create Personal Workspace</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The current endpoint creates one Personal Workspace for the signed-in user. It does not
          support creating additional shared workspaces or inviting members.
        </p>

        {alreadyOwnsWorkspace ? (
          <div role="status" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            You already own a workspace. The backend permits one Personal Workspace per owner.
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-800">
            Workspace name
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={120}
              required
              autoComplete="organization"
              placeholder="e.g. Product Team"
              className="mt-1.5"
            />
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" disabled={isSubmitting || alreadyOwnsWorkspace || name.trim().length < 2}>
              {isSubmitting ? "Creating..." : "Create workspace"}
            </Button>
            <Link href="/workspaces" className={buttonVariants({ variant: "outline" })}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
