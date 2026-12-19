"use client";

import React, { useState } from "react";
import { TaskType } from "@/domain/entities/task.entity";
import { AssigneeSummary } from "@/domain/entities/user.entity";
import { CreateTaskInput } from "@/domain/repositories/task.repository";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { AssigneePicker } from "../task/AssigneePicker";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";

interface TaskCreateModalProps {
  open: boolean;
  assignees: AssigneeSummary[];
  onClose: () => void;
  onSubmit: (input: Omit<CreateTaskInput, "projectId">) => Promise<unknown>;
}

export function TaskCreateModal({ open, assignees, onClose, onSubmit }: TaskCreateModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TaskType>("TASK");
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({ title, description, type, priority, assigneeId });
      setTitle("");
      setDescription("");
      setAssigneeId(null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} title="Tạo công việc mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Tiêu đề *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nhập tên công việc..."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Mô tả</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Loại</label>
            <Select value={type} onChange={(e) => setType(e.target.value as TaskType)} className="w-full">
              <option value="TASK">Task</option>
              <option value="BUG">Bug</option>
              <option value="STORY">Story</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Độ ưu tiên</label>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full"
            >
              {Object.values(TaskPriority).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Người thực hiện</label>
            <AssigneePicker assignees={assignees} value={assigneeId} onChange={setAssigneeId} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Đang tạo..." : "Tạo task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
