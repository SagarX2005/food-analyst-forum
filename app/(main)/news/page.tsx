"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Eye,
  Newspaper,
  Plus,
  Scale,
  Search,
  Sparkles,
} from "lucide-react";
import { Input } from "@components/ui/input";
import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { useAuth } from "@hooks/use-auth";
import {
  NewsService,
  NEWS_TOPIC_TAGS,
  type FullNewsArticle,
  type NewsTopicTag,
} from "@services/newsService";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NewsPage() {
  const { isAdmin } = useAuth();
  const [articles, setArticles] = React.useState<FullNewsArticle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selectedTag, setSelectedTag] = React.useState<NewsTopicTag | "All">("All");

  React.useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await NewsService.getPublishedNews({
        search,
        tag: selectedTag,
      });
      if (active) {
        setArticles(data);
        setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedTag]);

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <div className="space-y-10 py-4">
      {/* Header Banner */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-10 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#eef8e8] px-3 py-1 text-xs font-semibold text-[#266d00] dark:border-[#266d00]/40 dark:bg-[#1b5200]/50 dark:text-[#84dc5b]">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              Regulatory Intelligence
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0a2a4a] sm:text-4xl dark:text-white">
              Regulatory News &amp; Advisories
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Official FSSAI gazette notifications, NABL ISO/IEC 17025 checklist revisions, MRL
              updates, and food testing laboratory compliance briefings.
            </p>
          </div>

          {isAdmin() && (
            <Link href="/admin/news">
              <Button variant="green" className="gap-2">
                <Plus className="h-4 w-4" />
                Manage &amp; Publish News
              </Button>
            </Link>
          )}
        </div>

        {/* Search & Topic Filters */}
        <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FSSAI notifications, NABL 17025, MRL limits, spices..."
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["All", ...NEWS_TOPIC_TAGS] as const).map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#0a2a4a] text-white dark:bg-[#4a9d23] dark:text-slate-950"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0a2a4a] hover:text-[#0a2a4a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
            <Newspaper className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0a2a4a] dark:text-white">
            No regulatory advisories found
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {search || selectedTag !== "All"
              ? "Try clearing your search term or switching the regulatory topic filter."
              : "Published FSSAI notifications and NABL advisories will appear here as soon as they are posted."}
          </p>
          {(search || selectedTag !== "All") && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setSelectedTag("All");
              }}
            >
              Reset Filters
            </Button>
          )}
          {!search && selectedTag === "All" && isAdmin() && (
            <Link href="/admin/news" className="mt-4">
              <Button variant="green" size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Publish First Advisory
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Latest Advisory */}
          {featured && (
            <Link
              href={`/news/${featured.slug}`}
              className="group block overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4a9d23] hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {featured.image_url && (
                  <div className="lg:col-span-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featured.image_url}
                      alt={featured.title}
                      className="h-60 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] lg:h-full"
                    />
                  </div>
                )}
                <div
                  className={`flex flex-col justify-between p-7 sm:p-9 ${
                    featured.image_url ? "lg:col-span-7" : "lg:col-span-12"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge variant="green" className="gap-1 text-xs">
                        <Sparkles className="h-3 w-3" />
                        Latest Advisory
                      </Badge>
                      <span className="rounded-full bg-[#eaf1ff] px-2.5 py-0.5 text-xs font-semibold text-[#0a2a4a] dark:bg-[#143152] dark:text-[#d3e4ff]">
                        {NewsService.inferTopicTag(featured)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(featured.published_at)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {NewsService.calculateReadingTime(featured.content)} min read
                      </span>
                    </div>

                    <h2 className="text-2xl leading-snug font-extrabold text-[#0a2a4a] transition-colors group-hover:text-[#4a9d23] sm:text-3xl dark:text-white">
                      {featured.title}
                    </h2>

                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                      {featured.summary || featured.content}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      {featured.author?.full_name && (
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          By {featured.author.full_name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="h-3.5 w-3.5" />
                        {featured.views_count} views
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a2a4a] group-hover:text-[#4a9d23] dark:text-[#84dc5b]">
                      Read Full Advisory
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Remaining Articles Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {rest.map((article) => (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4a9d23] hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="green" className="text-[11px]">
                        {NewsService.inferTopicTag(article)}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(article.published_at)}
                      </span>
                    </div>

                    <h3 className="text-lg leading-snug font-bold text-[#0a2a4a] transition-colors group-hover:text-[#4a9d23] dark:text-white">
                      {article.title}
                    </h3>

                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {article.summary || article.content}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {NewsService.calculateReadingTime(article.content)} min
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="h-3.5 w-3.5" />
                        {article.views_count}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0a2a4a] group-hover:text-[#4a9d23] dark:text-[#84dc5b]">
                      Read more
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
