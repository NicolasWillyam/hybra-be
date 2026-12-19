// src/presentation/providers/RouteTransitionProvider.tsx
"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { PageSpinner } from "@/presentation/components/ui/PageSpinner";

interface RouteTransitionContextValue {
  isNavigating: boolean;
  startTransitionSpinner: () => void;
  stopTransitionSpinner: () => void;
}

const RouteTransitionContext =
  createContext<RouteTransitionContextValue | null>(null);

export function RouteTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const stopTransitionSpinner = useCallback(() => {
    clearTimer();
    setIsNavigating(false);
  }, [clearTimer]);

  const startTransitionSpinner = useCallback(() => {
    clearTimer();
    setIsNavigating(true);
    // Safety timeout tránh kẹt spinner nếu navigation bị cancel hoặc lỗi
    timeoutRef.current = window.setTimeout(() => {
      setIsNavigating(false);
    }, 8000);
  }, [clearTimer]);

  // Tắt spinner khi route hoặc query thay đổi xong
  useEffect(() => {
    void Promise.resolve().then(() => stopTransitionSpinner());
  }, [pathname, searchParams, stopTransitionSpinner]);

  // Bắt click vào link nội bộ để bật spinner sớm
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(href, window.location.origin);
        const currentUrl = new URL(window.location.href);

        if (nextUrl.origin !== currentUrl.origin) return;
        if (
          nextUrl.pathname === currentUrl.pathname &&
          nextUrl.search === currentUrl.search
        ) {
          return;
        }

        startTransitionSpinner();
      } catch {
        // Bỏ qua URL không hợp lệ
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimer();
    };
  }, [startTransitionSpinner, clearTimer]);

  return (
    <RouteTransitionContext.Provider
      value={{
        isNavigating,
        startTransitionSpinner,
        stopTransitionSpinner,
      }}
    >
      {children}
      {isNavigating ? <PageSpinner fullScreen label="" /> : null}
    </RouteTransitionContext.Provider>
  );
}

export function useRouteTransition() {
  const ctx = useContext(RouteTransitionContext);
  if (!ctx) {
    throw new Error(
      "useRouteTransition must be used within RouteTransitionProvider",
    );
  }
  return ctx;
}
