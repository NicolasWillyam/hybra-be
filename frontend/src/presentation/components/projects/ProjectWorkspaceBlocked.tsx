import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function ProjectWorkspaceBlocked() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-12">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Project workspace access is unavailable</h1>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          The backend Project, Board, and Sprint records do not identify a workspace. Although their APIs check project membership, they cannot prove that these resources belong to the selected workspace. Project, issue, board, and sprint views stay unavailable until the backend can enforce workspace isolation.
        </p>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          The Projects directory remains a read-only list of projects returned by the backend&apos;s current-user membership filter. It is not a list for the active workspace.
        </p>
        <Link href="/projects" className={buttonVariants({ variant: "outline", className: "mt-5" })}>
          <ArrowLeft className="h-4 w-4" />
          Back to all projects
        </Link>
      </div>
    </main>
  );
}
