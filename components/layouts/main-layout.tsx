"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@components/shared/header";
import { LeftSidebar } from "@components/shared/left-sidebar";
import { RightSidebar } from "@components/shared/right-sidebar";

const FULL_BLEED_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/verify-success",
  "/invitation-required",
  "/account-pending",
  "/unauthorized",
  "/request-invite",
  "/accept-invite",
];

export function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isFullBleed = FULL_BLEED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isFullBleed) {
    return (
      <div className="bg-background flex min-h-screen flex-col font-sans antialiased selection:bg-[#4a9d23] selection:text-white">
        <Header />
        <main className="w-full flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="bg-background flex min-h-screen flex-col font-sans antialiased selection:bg-[#4a9d23] selection:text-white">
      <Header />
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_300px]">
        {/* Left Fixed Sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-200/80 bg-white/70 lg:block dark:border-slate-800 dark:bg-slate-900/40">
          <LeftSidebar />
        </aside>

        {/* Center Main Column */}
        <main className="min-w-0 py-4 pb-16">{children}</main>

        {/* Right Contextual Sidebar */}
        <div className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto xl:block">
          <RightSidebar />
        </div>
      </div>
    </div>
  );
}
