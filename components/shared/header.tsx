"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronDown,
  FlaskConical,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
import { Button } from "@components/ui/button";
import { Avatar } from "@components/ui/avatar";
import { Badge } from "@components/ui/badge";
import { useAuth } from "@hooks/use-auth";
import { NotificationDropdown } from "./notification-dropdown";
import { LeftSidebar } from "./left-sidebar";

export function Header() {
  const router = useRouter();
  const { user, profile, role, organization, isAuthenticated, signOut, isAdmin, isSuperAdmin } =
    useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
    router.push("/");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (isAuthenticated) {
      router.push(`/forum?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/resources?q=${encodeURIComponent(q)}`);
    }
  };

  const fullName = profile?.full_name || user?.email?.split("@")[0] || "User";
  const avatarUrl = profile?.avatar_url || undefined;
  const username = profile?.username || profile?.id || user?.id || "analyst";
  const orgName = organization?.name;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Mobile Drawer Button + Brand Logo */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link href="/" className="group flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a2a4a] text-white shadow-xs transition-transform group-hover:scale-105">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M9 3H15M10 3V8.4L5.2 16.8C4.5 18 5.4 19.5 6.8 19.5H17.2C18.6 19.5 19.5 18 18.8 16.8L14 8.4V3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.5 14.5C10.5 14.5 12 13 13.5 13C14.8 13 15.8 13.7 16.8 14.5"
                    stroke="#4a9d23"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12.5 11.2C13.8 9.8 15.6 9.5 16.5 10.2C16.2 11.4 15.2 12.4 13.8 12.6"
                    fill="#4a9d23"
                  />
                </svg>
              </span>
              <span className="hidden text-sm font-extrabold tracking-tight text-[#0a2a4a] sm:inline dark:text-white">
                Food Analyst <span className="text-[#4a9d23]">Forum</span>
              </span>
            </Link>
          </div>

          {/* Center: Wide Reddit-style Pill Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden max-w-xl flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Food Analyst Forum — LC-MS/MS, FSSAI, SOPs..."
                className="h-10 w-full rounded-full border border-slate-200 bg-slate-100/80 pr-12 pl-10 text-sm text-slate-800 transition-all placeholder:text-slate-400 focus:border-[#0a2a4a] focus:bg-white focus:ring-2 focus:ring-[#0a2a4a]/10 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
              />
              <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-900">
                ⌘K
              </kbd>
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link href="/forum/create">
                  <Button
                    size="sm"
                    className="h-9 gap-1.5 rounded-full bg-[#4a9d23] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#3d831c]"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Create Post</span>
                  </Button>
                </Link>

                <NotificationDropdown />

                {/* Profile Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setUserMenuOpen(true)}
                  onMouseLeave={() => setUserMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 transition-all hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <Avatar src={avatarUrl} fallback={fullName} size="sm" />
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="animate-in fade-in-50 zoom-in-95 absolute top-full right-0 z-50 w-60 pt-2 duration-150">
                      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                        <div className="mb-1 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                          <p className="truncate text-sm font-bold text-[#0a2a4a] dark:text-white">
                            {fullName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-400">{user?.email}</p>
                          <div className="flex items-center gap-1.5 pt-2">
                            <Badge variant="green" className="text-[10px] uppercase">
                              {role}
                            </Badge>
                            {orgName && (
                              <span className="truncate text-[10px] font-medium text-slate-400">
                                · {orgName}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-0.5 py-1">
                          {isAdmin() && (
                            <Link
                              href="/admin"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-[#4a9d23] transition-colors hover:bg-[#4a9d23]/10"
                            >
                              <Settings className="h-3.5 w-3.5" />
                              {isSuperAdmin() ? "Super Admin Dashboard" : "Admin Dashboard"}
                            </Link>
                          )}
                          {role === "Recruiter" && (
                            <Link
                              href="/jobs/recruiter"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-lg bg-blue-50/60 px-3 py-2 text-xs font-bold text-[#0a2a4a] transition-colors hover:bg-blue-100/60"
                            >
                              <Briefcase className="h-3.5 w-3.5 text-[#0a2a4a]" />
                              Recruiter Dashboard
                            </Link>
                          )}
                          {[
                            { href: "/dashboard", icon: FlaskConical, label: "My Dashboard" },
                            { href: `/u/${username}`, icon: UserIcon, label: "Public Profile" },
                            { href: "/notifications", icon: Bell, label: "Notifications" },
                            { href: "/settings", icon: Settings, label: "Account Settings" },
                          ].map(({ href, icon: Icon, label }) => (
                            <Link
                              key={href}
                              href={href}
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0a2a4a] dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <Icon className="h-3.5 w-3.5 text-[#4a9d23]" />
                              {label}
                            </Link>
                          ))}
                        </div>

                        <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 rounded-full px-4 text-xs font-semibold text-slate-600 hover:text-[#0a2a4a]"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/request-invite">
                  <Button
                    variant="navy"
                    size="sm"
                    className="h-9 rounded-full px-4 text-xs font-semibold shadow-xs"
                  >
                    Request Invite
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed top-16 bottom-0 left-0 w-72 overflow-y-auto border-r border-slate-200 bg-white px-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <LeftSidebar onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
