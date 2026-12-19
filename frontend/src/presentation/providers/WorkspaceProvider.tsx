"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Workspace } from "@/domain/entities/workspace.entity";
import { container } from "@/infrastructure/config/container";
import { useAuth } from "@/presentation/hooks/useAuth";

const SELECTED_WORKSPACE_KEY = "hpro_selected_workspace_id";
const WORKSPACE_PAGE_SIZE = 100;

async function listAllWorkspaces() {
  const items: Workspace[] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;

  while (offset < total) {
    const page = await container.useCases.listWorkspaces.execute({
      offset,
      limit: WORKSPACE_PAGE_SIZE,
    });
    items.push(...page.items);
    total = page.total;
    if (page.items.length === 0) break;
    offset += page.items.length;
  }

  return { items };
}

interface WorkspaceContextValue {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  selectedWorkspaceId: string;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refreshWorkspaces: () => Promise<void>;
  selectWorkspace: (workspaceId: string) => void;
  createWorkspace: (name: string) => Promise<Workspace>;
  updateWorkspace: (workspaceId: string, name: string) => Promise<Workspace>;
  archiveWorkspace: (workspaceId: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function getPersistedSelection(workspaces: Workspace[]): string {
  const savedId = window.localStorage.getItem(SELECTED_WORKSPACE_KEY);
  const validSaved = workspaces.find(
    (workspace) => workspace.id === savedId && workspace.status === "ACTIVE",
  );
  const firstActive = workspaces.find((workspace) => workspace.status === "ACTIVE");
  const selectedId = validSaved?.id ?? firstActive?.id ?? "";
  if (selectedId) window.localStorage.setItem(SELECTED_WORKSPACE_KEY, selectedId);
  else window.localStorage.removeItem(SELECTED_WORKSPACE_KEY);
  return selectedId;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyPage = useCallback((page: { items: Workspace[] }) => {
    setWorkspaces(page.items);
    setSelectedWorkspaceId(getPersistedSelection(page.items));
    setError(null);
  }, []);

  const refreshWorkspaces = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const page = await listAllWorkspaces();
      applyPage(page);
    } catch {
      setError("Workspaces could not be loaded. Check your connection and retry.");
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }, [applyPage]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    void listAllWorkspaces()
      .then((page) => {
        if (active) applyPage(page);
      })
      .catch(() => {
        if (active) setError("Workspaces could not be loaded. Check your connection and retry.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, applyPage]);

  const selectWorkspace = useCallback(
    (workspaceId: string) => {
      const next = workspaces.find(
        (workspace) => workspace.id === workspaceId && workspace.status === "ACTIVE",
      );
      if (!next) return;

      setSelectedWorkspaceId(next.id);
      window.localStorage.setItem(SELECTED_WORKSPACE_KEY, next.id);
      if (pathname.startsWith("/workspaces/")) {
        router.push(`/workspaces/${next.id}`);
      }
    },
    [pathname, router, workspaces],
  );

  const createWorkspace = useCallback(async (name: string) => {
    const workspace = await container.useCases.createWorkspace.execute({ name });
    setWorkspaces((current) => [workspace, ...current.filter((item) => item.id !== workspace.id)]);
    setSelectedWorkspaceId(workspace.id);
    window.localStorage.setItem(SELECTED_WORKSPACE_KEY, workspace.id);
    return workspace;
  }, []);

  const updateWorkspace = useCallback(async (workspaceId: string, name: string) => {
    const workspace = await container.useCases.updateWorkspace.execute(workspaceId, { name });
    setWorkspaces((current) => current.map((item) => item.id === workspace.id ? workspace : item));
    return workspace;
  }, []);

  const archiveWorkspace = useCallback(async (workspaceId: string) => {
    const archived = await container.useCases.archiveWorkspace.execute(workspaceId);
    const next = workspaces.map((item) => item.id === archived.id ? archived : item);
    const selectedId = selectedWorkspaceId === archived.id
      ? next.find((item) => item.status === "ACTIVE")?.id ?? ""
      : selectedWorkspaceId;
    setWorkspaces(next);
    setSelectedWorkspaceId(selectedId);
    if (selectedId) window.localStorage.setItem(SELECTED_WORKSPACE_KEY, selectedId);
    else window.localStorage.removeItem(SELECTED_WORKSPACE_KEY);
  }, [selectedWorkspaceId, workspaces]);

  const activeWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ?? null,
    [selectedWorkspaceId, workspaces],
  );

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      selectedWorkspaceId,
      isLoading,
      isRefreshing,
      error,
      refreshWorkspaces,
      selectWorkspace,
      createWorkspace,
      updateWorkspace,
      archiveWorkspace,
    }),
    [
      workspaces,
      activeWorkspace,
      selectedWorkspaceId,
      isLoading,
      isRefreshing,
      error,
      refreshWorkspaces,
      selectWorkspace,
      createWorkspace,
      updateWorkspace,
      archiveWorkspace,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspaceContext() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspaceContext must be used inside WorkspaceProvider");
  return context;
}
