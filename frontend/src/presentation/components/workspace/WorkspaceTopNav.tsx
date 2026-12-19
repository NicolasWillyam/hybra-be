"use client";

import * as React from "react";
import {
  Bell,
  ChevronDown,
  HelpCircle,
  LayoutGrid,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import { Button } from "@/presentation/components/ui/button";

interface WorkspaceTopNavProps {
  userName?: string;
  onCreateClick: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

const TOP_MENUS = [
  "Your work",
  "Projects",
  "Filters",
  "Dashboards",
  "Teams",
  "Plans",
  "Apps",
];

export function WorkspaceTopNav({
  userName = "HP",
  onCreateClick,
  searchQuery = "",
  onSearchChange,
}: WorkspaceTopNavProps) {
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[#dcdfe4] bg-white px-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="App switcher"
          className="flex h-8 w-8 items-center justify-center rounded-[3px] text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
        >
          <LayoutGrid className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 pr-1">
          <span className="flex h-5 w-5 items-center justify-center rounded-[3px] bg-[#0c66e4] text-[10px] font-bold text-white">
            H
          </span>
          <span className="text-sm font-bold text-[#172b4d]">H-Pro</span>
        </div>

        <nav className="hidden items-center gap-0.5 md:flex">
          {TOP_MENUS.map((menu) => (
            <button
              key={menu}
              type="button"
              className="inline-flex h-8 items-center gap-1 rounded-[3px] px-2.5 text-xs font-medium text-[#44546f] hover:bg-[#f1f2f4] hover:text-[#172b4d] cursor-pointer"
            >
              <span>{menu}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
          ))}
        </nav>

        <Button
          type="button"
          size="sm"
          onClick={onCreateClick}
          className="h-7 px-2.5 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create</span>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden rounded-[3px] border border-[#9f8fef] bg-[#f3f0ff] px-2 py-0.5 text-[11px] font-semibold text-[#5e4db2] lg:inline-block">
          30 days left
        </span>

        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#626f86]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search"
            className="h-8 w-52 rounded-[3px] border border-[#dcdfe4] bg-white pr-3 pl-8 text-xs text-[#172b4d] placeholder:text-[#626f86] focus:border-[#0c66e4] focus:outline-none"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
        >
          <Bell className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Help"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Settings"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172b4d] text-[11px] font-bold text-white">
          {initials || "HP"}
        </div>
      </div>
    </header>
  );
}
