import { BoardColumnConfig } from "@/domain/board/board-column.entity";
import { IBoardColumnRepository } from "@/domain/board/board-column.repository";

export const DEFAULT_BOARD_COLUMNS_CONFIG: BoardColumnConfig[] = [
  {
    id: "col-todo",
    key: "TO DO",
    label: "TO DO",
    wipLimit: null,
    accentColor: "#6B778C",
    order: 0,
  },
  {
    id: "col-concepting",
    key: "CONCEPTING",
    label: "CONCEPTING",
    wipLimit: null,
    accentColor: "#0052CC",
    order: 1,
  },
  {
    id: "col-design",
    key: "DESIGN",
    label: "DESIGN",
    wipLimit: null,
    accentColor: "#6554C0",
    order: 2,
  },
];

export class HttpBoardColumnRepository implements IBoardColumnRepository {
  constructor(private readonly baseUrl: string) {}

  private storageKey(projectId: string) {
    return `jira-clone:board-columns:${projectId}`;
  }

  private readLocal(projectId: string): BoardColumnConfig[] | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(this.storageKey(projectId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as BoardColumnConfig[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  private writeLocal(projectId: string, columns: BoardColumnConfig[]) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        this.storageKey(projectId),
        JSON.stringify(columns),
      );
    } catch {
      // Ignore storage errors
    }
  }

  async getColumns(projectId: string): Promise<BoardColumnConfig[]> {
    const local = this.readLocal(projectId);
    try {
      const res = await fetch(
        `${this.baseUrl}/projects/${encodeURIComponent(projectId)}/board-columns`,
        {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        },
      );
      if (!res.ok) {
        return local ?? DEFAULT_BOARD_COLUMNS_CONFIG;
      }
      const data = (await res.json()) as BoardColumnConfig[];
      if (Array.isArray(data) && data.length > 0) {
        const sorted = [...data].sort((a, b) => a.order - b.order);
        this.writeLocal(projectId, sorted);
        return sorted;
      }
      return local ?? DEFAULT_BOARD_COLUMNS_CONFIG;
    } catch {
      return local ?? DEFAULT_BOARD_COLUMNS_CONFIG;
    }
  }

  async saveColumns(
    projectId: string,
    columns: BoardColumnConfig[],
  ): Promise<BoardColumnConfig[]> {
    this.writeLocal(projectId, columns);

    const res = await fetch(
      `${this.baseUrl}/projects/${encodeURIComponent(projectId)}/board-columns`,
      {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columns }),
      },
    );

    if (!res.ok) {
      throw new Error(`Failed to save board columns (${res.status})`);
    }

    const saved = (await res.json()) as BoardColumnConfig[];
    const result = Array.isArray(saved) && saved.length > 0 ? saved : columns;
    this.writeLocal(projectId, result);
    return result;
  }
}
