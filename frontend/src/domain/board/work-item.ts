export type WorkItemStatus = "TODO" | "CONCEPTING" | "DESIGN";

export interface WorkItem {
  id: string;
  projectId: string;
  title: string;
  status: WorkItemStatus;
  order: number;
}

export interface BoardColumn {
  key: WorkItemStatus;
  label: string;
  badgeClass: string;
}

export const DEFAULT_BOARD_COLUMNS: BoardColumn[] = [
  {
    key: "TODO",
    label: "TO DO",
    badgeClass: "bg-slate-200/80 text-slate-700",
  },
  {
    key: "CONCEPTING",
    label: "CONCEPTING",
    badgeClass: "bg-blue-100 text-[#0052CC]",
  },
  {
    key: "DESIGN",
    label: "DESIGN",
    badgeClass: "bg-purple-100 text-purple-700",
  },
];
