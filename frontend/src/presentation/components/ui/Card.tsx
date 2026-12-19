import * as React from "react";
import { cn } from "@/shared/utils/cn";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border border-[#dcdfe4] bg-white shadow-xs", className)}
      {...props}
    />
  );
}
