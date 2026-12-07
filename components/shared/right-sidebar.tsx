"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileText, GraduationCap, ShieldCheck } from "lucide-react";
import { NewsService, type FullNewsArticle } from "@services/newsService";
import { ResourceService, type FullResource } from "@services/resourceService";
import { CourseService, type FullCourse } from "@services/courseService";
import { useAuth } from "@hooks/use-auth";

export function RightSidebar() {
  const { isAuthenticated, role } = useAuth();
  const [alerts, setAlerts] = React.useState<FullNewsArticle[]>([]);
  const [topResources, setTopResources] = React.useState<FullResource[]>([]);
  const [topCourse, setTopCourse] = React.useState<FullCourse | null>(null);

  React.useEffect(() => {
    let active = true;
    async function loadWidgets() {
      const [newsData, resData, courseData] = await Promise.all([
        NewsService.getPublishedNews({ limit: 4 }),
        ResourceService.getResources({ sortBy: "most_downloaded", limit: 2 }),
        CourseService.getCourses({ limit: 1 }),
      ]);
      if (!active) return;
      setAlerts(newsData);
      setTopResources(resData);
      setTopCourse(courseData[0] ?? null);
    }
    void loadWidgets();
    return () => {
      active = false;
    };
  }, []);

  return (
    <aside className="space-y-4 py-4">
      {/* Widget 1: Latest FSSAI & NABL Alerts (always public) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0a2a4a] dark:text-white">
            Latest FSSAI &amp; NABL Alerts
          </h2>
          <Link
            href="/news"
            className="text-xs font-semibold text-[#4a9d23] hover:underline"
          >
            View all
          </Link>
        </div>

        {alerts.length === 0 ? (
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4a9d23]" />
              <Link href="/news" className="hover:text-[#0a2a4a] dark:hover:text-white">
                FSSAI advisory on pesticide MRLs &amp; fortified foods
              </Link>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4a9d23]" />
              <Link href="/news" className="hover:text-[#0a2a4a] dark:hover:text-white">
                NABL ISO/IEC 17025 checklist &amp; PT updates
              </Link>
            </li>
          </ul>
        ) : (
          <ul className="space-y-3">
            {alerts.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4a9d23]" />
                <Link
                  href={`/news/${item.slug}`}
                  className="line-clamp-2 text-xs leading-snug font-medium text-slate-700 transition-colors hover:text-[#4a9d23] dark:text-slate-300"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Widget 2: Trending SOPs & Courses (always public) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0a2a4a] dark:text-white">
            Trending SOPs &amp; Courses
          </h2>
          <Link
            href="/resources"
            className="text-xs font-semibold text-[#4a9d23] hover:underline"
          >
            Browse
          </Link>
        </div>

        <div className="space-y-3">
          {topResources.map((res) => (
            <Link
              key={res.id}
              href={`/resources/${res.id}`}
              className="group flex items-start gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                <FileText className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-1 text-xs font-semibold text-slate-800 group-hover:text-[#4a9d23] dark:text-slate-200">
                  {res.title}
                </p>
                <p className="font-mono text-[11px] text-slate-400 uppercase">
                  {res.file_format || "PDF"} · {res.downloads_count} downloads
                </p>
              </div>
            </Link>
          ))}

          {topCourse && (
            <Link
              href={`/training/${topCourse.slug || topCourse.id}`}
              className="group flex items-start gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef8e8] text-[#266d00] dark:bg-[#1b5200]/60 dark:text-[#84dc5b]">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-1 text-xs font-semibold text-slate-800 group-hover:text-[#4a9d23] dark:text-slate-200">
                  {topCourse.title}
                </p>
                <p className="font-mono text-[11px] text-slate-400 capitalize">
                  {topCourse.duration_hours} hrs · {topCourse.level}
                </p>
              </div>
            </Link>
          )}

          {topResources.length === 0 && !topCourse && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Explore accredited SOPs in{" "}
              <Link href="/resources" className="font-semibold text-[#4a9d23] hover:underline">
                SOP Library
              </Link>{" "}
              or courses in{" "}
              <Link href="/training" className="font-semibold text-[#4a9d23] hover:underline">
                Training
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      {/* Widget 3: Verified Network Deep Navy Card */}
      <div className="flims-grid-bg rounded-2xl bg-[#0a2a4a] p-5 text-white shadow-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4a9d23]/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#84dc5b] uppercase">
          <ShieldCheck className="h-3 w-3" />
          Verified Network
        </span>
        <h3 className="mt-2.5 text-base font-extrabold text-white">Food Analyst Forum</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 border-y border-white/10 py-3">
          <div>
            <p className="font-mono text-lg font-bold text-white tabular-nums">5,000+</p>
            <p className="text-[11px] text-slate-300">Verified Analysts</p>
          </div>
          <div>
            <p className="font-mono text-lg font-bold text-[#84dc5b] tabular-nums">1,000+</p>
            <p className="text-[11px] text-slate-300">Accredited Labs</p>
          </div>
        </div>
        <div className="mt-3">
          {!isAuthenticated ? (
            <Link
              href="/request-invite"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#84dc5b] hover:underline"
            >
              Request an Invitation <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : role !== "Recruiter" && role !== "Super Admin" ? (
            <Link
              href="/apply-recruiter"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#84dc5b] hover:underline"
            >
              Apply as Verified Recruiter <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/flims"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#84dc5b] hover:underline"
            >
              Explore FLIMS Platform <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
