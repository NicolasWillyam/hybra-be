"use client";

import * as React from "react";
import { cn } from "@/shared/utils/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-[3px] border border-[#8590a2] bg-white px-3 py-2 text-sm text-[#172b4d] placeholder:text-[#626f86] focus:border-[#0c66e4] focus:outline-none focus:ring-2 focus:ring-[#0c66e4]/20 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
