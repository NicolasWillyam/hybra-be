import React, { Suspense } from "react";
import { AuthProvider } from "@/presentation/providers/AuthProvider";
import { QueryProvider } from "@/presentation/providers/QueryProvider";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { RouteTransitionProvider } from "@/presentation/providers/RouteTransitionProvider";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={cn("font-sans", geist.variable)}>
      <body>
        <QueryProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <RouteTransitionProvider>{children}</RouteTransitionProvider>
            </Suspense>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
