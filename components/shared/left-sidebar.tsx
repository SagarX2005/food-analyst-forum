"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Building2,
  ChevronDown,
  FlaskConical,
  FolderOpen,
  GraduationCap,
  Home,
  Lock,
  Newspaper,
  Scale,
  Users,
} from "lucide-react";
import { cn } from "@lib/utils";
import { useAuth } from "@hooks/use-auth";

const COMMUNITIES = [
  { name: "f/LC-MS-MS", slug: "lc-ms-ms", badgeBg: "bg-[#0a2a4a] text-white", abbr: "LC" },
  {
    name: "f/FSSAI-Regulations",
    slug: "fssai-regulations",
    badgeBg: "bg-amber-500 text-white",
    abbr: "FS",
  },
  {
    name: "f/NABL-17025",
    slug: "nabl-17025",
    badgeBg: "bg-blue-600 text-white",
    abbr: "NB",
  },
  {
    name: "f/Microbiology",
    slug: "microbiology",
    badgeBg: "bg-purple-600 text-white",
    abbr: "MB",
  },
  {
    name: "f/Export-MRLs",
    slug: "export-mrls",
    badgeBg: "bg-[#4a9d23] text-white",
    abbr: "MR",
  },
];

interface LeftSidebarProps {
  onNavigate?: () => void;
}

export function LeftSidebar({ onNavigate }: LeftSidebarProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [communitiesOpen, setCommunitiesOpen] = React.useState(true);

  const primaryLinks = [
    { href: "/", label: "Home", icon: Home, locked: false },
    { href: "/news", label: "Regulatory News", icon: Newspaper, locked: false },
    { href: "/resources", label: "SOP Library", icon: FolderOpen, locked: false },
    { href: "/training", label: "Training", icon: GraduationCap, locked: false },
    { href: "/jobs", label: "Jobs", icon: Briefcase, locked: !isAuthenticated },
    { href: "/org", label: "Accredited Labs", icon: Building2, locked: false },
    { href: "/people", label: "Analysts Directory", icon: Users, locked: false },
    { href: "/flims", label: "FLIMS Platform", icon: FlaskConical, locked: false },
  ];

  return (
    <div className="flex h-full flex-col gap-5 py-4 pr-3">
      {/* Primary Navigation */}
      <nav aria-label="Main Feed Navigation" className="space-y-1">
        {primaryLinks.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname === "/forum"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.locked ? "/request-invite" : item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors",
                isActive
                  ? "bg-[#e8eef5] text-[#0a2a4a] dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0a2a4a] dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white",
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-[18px] w-[18px]",
                    isActive ? "text-[#0a2a4a] dark:text-[#84dc5b]" : "text-slate-500",
                  )}
                />
                <span>{item.label}</span>
              </span>
              {item.locked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 dark:border-slate-800" />

      {/* Communities (Reddit-style f/ topics) */}
      <div>
        <button
          type="button"
          onClick={() => setCommunitiesOpen((prev) => !prev)}
          className="mb-2 flex w-full items-center justify-between px-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase hover:text-[#0a2a4a] dark:text-slate-400"
        >
          <span className="flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5" />
            Communities
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-150",
              communitiesOpen && "rotate-180",
            )}
          />
        </button>

        {communitiesOpen && (
          <div className="space-y-1">
            {COMMUNITIES.map((community) => (
              <Link
                key={community.slug}
                href={isAuthenticated ? `/forum?category=${community.slug}` : "/request-invite"}
                onClick={onNavigate}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0a2a4a] dark:text-slate-300 dark:hover:bg-slate-800/70"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${community.badgeBg}`}
                  >
                    {community.abbr}
                  </span>
                  <span className="truncate">{community.name}</span>
                </span>
                {!isAuthenticated && <Lock className="h-3 w-3 shrink-0 text-slate-400" />}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer Micro Links */}
      <div className="mt-auto border-t border-slate-200 px-3 pt-4 text-[11px] text-slate-400 dark:border-slate-800">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <Link href="/about" onClick={onNavigate} className="hover:text-[#0a2a4a]">
            About
          </Link>
          <Link href="/contact" onClick={onNavigate} className="hover:text-[#0a2a4a]">
            Contact
          </Link>
          <Link href="/flims" onClick={onNavigate} className="hover:text-[#0a2a4a]">
            FLIMS
          </Link>
        </div>
        <p className="mt-2">© {new Date().getFullYear()} Food Analyst Forum</p>
      </div>
    </div>
  );
}
