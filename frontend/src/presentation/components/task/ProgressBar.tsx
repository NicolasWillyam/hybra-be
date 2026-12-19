import { ProjectProgressSummary } from "@/application/projects/calculate-project-progress.use-case";

export function ProgressBar({ progress }: { progress: ProjectProgressSummary }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="mb-1.5 flex items-center justify-between text-xs text-slate-600">
        <span>
          Tiến độ hoàn thành: <strong>{progress.done}/{progress.total}</strong> tasks
        </span>
        <span className="font-semibold text-blue-600">{progress.completionRate}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-blue-600 transition-all"
          style={{ width: `${progress.completionRate}%` }}
        />
      </div>
    </div>
  );
}
