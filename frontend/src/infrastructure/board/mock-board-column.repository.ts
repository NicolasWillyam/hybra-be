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

const MOCK_SEED_BY_PROJECT: Record<string, BoardColumnConfig[]> = {
  "landing-page": DEFAULT_BOARD_COLUMNS_CONFIG,
};

export class MockBoardColumnRepository implements IBoardColumnRepository {
  private storageKey(projectId: string) {
    return `jira-clone:mock-board-columns:${projectId}`;
  }

  private readStorage(projectId: string): BoardColumnConfig[] | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(this.storageKey(projectId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as BoardColumnConfig[];
      return Array.isArray(parsed) && parsed.length > 0
        ? [...parsed].sort((a, b) => a.order - b.order)
        : null;
    } catch {
      return null;
    }
  }

  private writeStorage(projectId: string, columns: BoardColumnConfig[]) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        this.storageKey(projectId),
        JSON.stringify(columns),
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  async getColumns(projectId: string): Promise<BoardColumnConfig[]> {
    await new Promise((r) => setTimeout(r, 120));
    const saved = this.readStorage(projectId);
    if (saved) return saved;

    const seeded =
      MOCK_SEED_BY_PROJECT[projectId] ?? DEFAULT_BOARD_COLUMNS_CONFIG;
    this.writeStorage(projectId, seeded);
    return seeded;
  }

  async saveColumns(
    projectId: string,
    columns: BoardColumnConfig[],
  ): Promise<BoardColumnConfig[]> {
    await new Promise((r) => setTimeout(r, 180));
    const normalized = columns.map((col, idx) => ({
      ...col,
      key: col.key.trim().toUpperCase(),
      label: col.label.trim() || col.key.trim().toUpperCase(),
      order: idx,
    }));
    this.writeStorage(projectId, normalized);
    return normalized;
  }
}
