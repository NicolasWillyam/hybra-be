"use client";

import { use } from "react";
import { useBoardTasks } from "@/presentation/hooks/useBoardTasks";
import { TaskStatusBadge } from "@/presentation/components/task/TaskStatusBadge";
import { AssigneePicker } from "@/presentation/components/task/AssigneePicker";
import { Table } from "@/presentation/components/ui/Table";

export default function ProjectTaskListPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const { tasks, assignees, assignTask } = useBoardTasks(projectId);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Danh sách công việc</h1>
      <Table>
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Mã</th>
            <th className="px-4 py-3">Tiêu đề</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3">Ưu tiên</th>
            <th className="px-4 py-3">Phân công</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {tasks.map((task) => (
            <tr key={task.id}>
              <td className="px-4 py-3 font-medium text-slate-600">{task.key}</td>
              <td className="px-4 py-3 font-medium text-slate-900">{task.title}</td>
              <td className="px-4 py-3">
                <TaskStatusBadge status={task.status} />
              </td>
              <td className="px-4 py-3 text-xs">{task.priority}</td>
              <td className="px-4 py-3">
                <AssigneePicker
                  assignees={assignees}
                  value={task.assigneeId}
                  onChange={(id) => assignTask(task.id, id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
