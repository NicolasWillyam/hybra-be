import { Task } from "@/domain/entities/task.entity";
import { CreateTaskInput, TaskRepository, UpdateTaskInput } from "@/domain/repositories/task.repository";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { HttpClient } from "../http/http-client";
import { TaskMapper } from "../mappers/task.mapper";

const STORAGE_KEY = "hpro_mvp_tasks";

const SEED_TASKS: Task[] = [
  {
    id: "task-1",
    key: "HPRO-1",
    projectId: "proj-hpro-mvp",
    title: "Thiết kế luồng đăng nhập & phân quyền RBAC",
    description: "Kết nối API /api/v1/auth và /api/v1/roles",
    type: "STORY",
    status: TaskStatus.DONE,
    priority: TaskPriority.HIGH,
    assigneeId: null,
    reporterId: "system",
    dueDate: null,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "task-2",
    key: "HPRO-2",
    projectId: "proj-hpro-mvp",
    title: "Xây dựng Kanban Board & kéo thả trạng thái",
    description: "Hỗ trợ lọc theo người phụ trách và tiến độ",
    type: "TASK",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    assigneeId: null,
    reporterId: "system",
    dueDate: null,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "task-3",
    key: "HPRO-3",
    projectId: "proj-hpro-mvp",
    title: "Kiểm thử luồng tạo & giao task cho thành viên",
    type: "BUG",
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    assigneeId: null,
    reporterId: "system",
    dueDate: null,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export class HttpTaskRepository implements TaskRepository {
  constructor(
    private readonly http: HttpClient,
    private readonly useLocalFallback: boolean = true
  ) {}

  private readLocal(): Task[] {
    if (typeof window === "undefined") return SEED_TASKS;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_TASKS));
      return SEED_TASKS;
    }
    return JSON.parse(raw) as Task[];
  }

  private writeLocal(tasks: Task[]) {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    try {
      const list = await this.http.get<Record<string, unknown>[]>(`/projects/${projectId}/tasks`);
      return list.map(TaskMapper.toDomain);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      return this.readLocal().filter((t) => t.projectId === projectId);
    }
  }

  async getTaskById(taskId: string): Promise<Task> {
    try {
      const dto = await this.http.get<Record<string, unknown>>(`/tasks/${taskId}`);
      return TaskMapper.toDomain(dto);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const found = this.readLocal().find((t) => t.id === taskId);
      if (!found) throw err;
      return found;
    }
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    try {
      const dto = await this.http.post<Record<string, unknown>>(`/projects/${input.projectId}/tasks`, input);
      return TaskMapper.toDomain(dto);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const all = this.readLocal();
      const created: Task = {
        id: `task-${Date.now()}`,
        key: `HPRO-${all.length + 1}`,
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        type: input.type ?? "TASK",
        status: TaskStatus.TODO,
        priority: input.priority ?? TaskPriority.MEDIUM,
        assigneeId: input.assigneeId ?? null,
        reporterId: "current-user",
        dueDate: input.dueDate ?? null,
        order: all.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.writeLocal([created, ...all]);
      return created;
    }
  }

  async updateTask(taskId: string, input: UpdateTaskInput): Promise<Task> {
    try {
      const dto = await this.http.patch<Record<string, unknown>>(`/tasks/${taskId}`, input);
      return TaskMapper.toDomain(dto);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const all = this.readLocal();
      const idx = all.findIndex((t) => t.id === taskId);
      if (idx === -1) throw err;
      const updated: Task = {
        ...all[idx],
        ...input,
        updatedAt: new Date().toISOString(),
      };
      all[idx] = updated;
      this.writeLocal(all);
      return updated;
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      await this.http.delete(`/tasks/${taskId}`);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const all = this.readLocal().filter((t) => t.id !== taskId);
      this.writeLocal(all);
    }
  }
}
