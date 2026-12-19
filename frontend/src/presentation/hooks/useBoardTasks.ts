"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Task } from "@/domain/entities/task.entity";
import { AssigneeSummary } from "@/domain/entities/user.entity";
import { CreateTaskInput } from "@/domain/repositories/task.repository";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { TaskFilterCriteria } from "@/application/tasks/filter-tasks.use-case";
import { container } from "@/infrastructure/config/container";

export function useBoardTasks(projectId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignees, setAssignees] = useState<AssigneeSummary[]>([]);
  const [filters, setFilters] = useState<TaskFilterCriteria>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBoard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [taskList, userList] = await Promise.all([
        container.repositories.task.getTasksByProject(projectId),
        container.useCases.listAssignees.execute().catch(() => []),
      ]);
      setTasks(taskList);
      setAssignees(userList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load board");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void Promise.resolve().then(() => loadBoard());
  }, [loadBoard]);

  const filteredTasks = useMemo(
    () => container.useCases.filterTasks.execute(tasks, filters),
    [tasks, filters]
  );

  const progress = useMemo(
    () => container.useCases.calculateProjectProgress.execute(tasks),
    [tasks]
  );

  const createTask = useCallback(
    async (input: Omit<CreateTaskInput, "projectId">) => {
      const created = await container.useCases.createTask.execute({ ...input, projectId });
      setTasks((prev) => [created, ...prev]);
      return created;
    },
    [projectId]
  );

  const assignTask = useCallback(async (taskId: string, assigneeId: string | null) => {
    const updated = await container.useCases.assignTask.execute(taskId, assigneeId);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
  }, []);

  const moveTaskStatus = useCallback(async (task: Task, nextStatus: TaskStatus) => {
    const updated = await container.useCases.moveTaskStatus.execute(task, nextStatus);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
  }, []);

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    assignees,
    filters,
    setFilters,
    progress,
    isLoading,
    error,
    createTask,
    assignTask,
    moveTaskStatus,
    reload: loadBoard,
  };
}
