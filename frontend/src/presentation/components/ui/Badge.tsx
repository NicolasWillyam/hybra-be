import * as React from "react";
import { cn } from "@/shared/utils/cn";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase",
        className
      )}
      {...props}
    />
  );
}
