import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { TASK_STATUS_META } from "@/presentation/strategies/task-visual.strategy";
import { Badge } from "../ui/Badge";

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const meta = TASK_STATUS_META[status];
  return <Badge className={meta.badgeClass}>{meta.label}</Badge>;
}
