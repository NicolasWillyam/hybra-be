"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Project } from "@/domain/entities/project.entity";
import { container } from "@/infrastructure/config/container";

export type ViewMode = "table" | "grid";
export type FilterScope = "all" | "starred";

const STARRED_STORAGE_KEY = "hpro_starred_projects_v1";

function readInitialStarred(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STARRED_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function useProjectsDirectory() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterScope, setFilterScope] = useState<FilterScope>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [sortAsc, setSortAsc] = useState(true);
  const [starredIds, setStarredIds] =
    useState<Record<string, boolean>>(readInitialStarred);

  const loadProjects = useCallback(
    async (isMountedRef?: { current: boolean }) => {
      setLoading(true);
      try {
        const page = await container.useCases.getProjects.execute();
        if (isMountedRef && !isMountedRef.current) return;
        setProjects(page.items);

        setStarredIds((prev) => {
          if (Object.keys(prev).length > 0) return prev;
          return page.items.length > 0 ? { [page.items[0].id]: true } : {};
        });
      } finally {
        if (!isMountedRef || isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const mounted = { current: true };
    void Promise.resolve().then(() => loadProjects(mounted));
    return () => {
      mounted.current = false;
    };
  }, [loadProjects]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      STARRED_STORAGE_KEY,
      JSON.stringify(starredIds),
    );
  }, [starredIds]);

  const toggleStar = useCallback((id: string, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    setStarredIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const toggleSortDirection = useCallback(() => {
    setSortAsc((prev) => !prev);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setFilterScope("all");
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return projects
      .filter((p) => {
        if (filterScope === "starred" && !starredIds[p.id]) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.key.toLowerCase().includes(q) ||
          (p.description ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const starDiff =
          Number(Boolean(starredIds[b.id])) - Number(Boolean(starredIds[a.id]));
        if (starDiff !== 0) return starDiff;
        const cmp = a.name.localeCompare(b.name);
        return sortAsc ? cmp : -cmp;
      });
  }, [projects, searchQuery, filterScope, starredIds, sortAsc]);

  const starredCount = useMemo(
    () => projects.filter((p) => starredIds[p.id]).length,
    [projects, starredIds],
  );

  const hasActiveFilter =
    Boolean(searchQuery.trim()) || filterScope === "starred";

  return {
    projects,
    filteredProjects,
    loading,
    searchQuery,
    setSearchQuery,
    filterScope,
    setFilterScope,
    viewMode,
    setViewMode,
    sortAsc,
    toggleSortDirection,
    starredIds,
    starredCount,
    hasActiveFilter,
    toggleStar,
    resetFilters,
    refreshProjects: () => loadProjects(),
  };
}
