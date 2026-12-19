"use client";

import { useCallback, useEffect, useState } from "react";

export type QuickstartMode = "open" | "minimized" | "hidden";

export function useQuickstartState(projectId: string) {
  const storageKey = `jira-clone:quickstart:${projectId}`;
  const [mode, setMode] = useState<QuickstartMode>("minimized");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(storageKey) as QuickstartMode | null;
        setMode(
          saved === "open" || saved === "minimized" || saved === "hidden"
            ? saved
            : "open",
        );
      } catch {
        setMode("open");
      } finally {
        setHydrated(true);
      }
    });

    return () => {
      active = false;
    };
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
