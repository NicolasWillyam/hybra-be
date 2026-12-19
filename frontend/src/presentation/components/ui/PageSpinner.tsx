"use client";

import React from "react";

interface PageSpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export function PageSpinner({
  label = "Đang tải...",
  fullScreen = false,
}: PageSpinnerProps) {
  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/70 backdrop-blur-[2px] transition-opacity"
          : "flex min-h-[240px] w-full flex-col items-center justify-center gap-3 py-12"
      }
      role="status"
      aria-live="polite"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-muted border-t-primary" />
      {label ? (
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      ) : null}
    </div>
  );
}
