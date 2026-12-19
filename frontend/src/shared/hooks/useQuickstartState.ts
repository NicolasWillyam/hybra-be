"use client";

import { useCallback, useEffect, useState } from "react";

export type QuickstartMode = "open" | "minimized" | "hidden";

export function useQuickstartState(projectId: string) {
  const storageKey = `jira-clone:quickstart:${projectId}`;
  const [mode, setMode] = useState<QuickstartMode>("minimized");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        storageKey,
      ) as QuickstartMode | null;
      if (saved === "open" || saved === "minimized" || saved === "hidden") {
        setMode(saved);
      } else {
        setMode("open");
      }
    } catch {
      setMode("open");
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  const updateMode = useCallback(
    (next: QuickstartMode) => {
      setMode(next);
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Ignore storage quota errors
      }
    },
    [storageKey],
  );

  return {
    hydrated,
    mode,
    openDrawer: () => updateMode("open"),
    dismissToPill: () => updateMode("minimized"),
    hideCompletely: () => updateMode("hidden"),
  };
}
