"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Eye,
  Newspaper,
  Share2,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { NewsService, type FullNewsArticle } from "@services/newsService";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function NewsDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [article, setArticle] = React.useState<FullNewsArticle | null>(null);
  const [related, setRelated] = React.useState<FullNewsArticle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      setLoading(true);
      const found = await NewsService.getNewsBySlug(slug);
      if (!active) return;

      setArticle(found);
      setLoading(false);

      if (found) {
        void NewsService.incrementViews(found.id);
        const recent = await NewsService.getPublishedNews({ limit: 4 });
        if (active) {
          setRelated(recent.filter((item) => item.id !== found.id).slice(0, 3));
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browsers
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-8">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-12 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-80 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <Newspaper className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#0a2a4a] dark:text-white">Advisory Not Found</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          This regulatory update may have been archived or removed.
        </p>
        <Link href="/news" className="mt-6">
          <Button variant="navy" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Regulatory News
          </Button>
        </Link>
      </div>
    );
  }

  const topicTag = NewsService.inferTopicTag(article);
  const readMins = NewsService.calculateReadingTime(article.content);

  return (
    <div className="mx-auto max-w-4xl space-y-10 py-4">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-[#0a2a4a] dark:text-slate-400 dark:hover:text-[#84dc5b]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Regulatory News
      </Link>

      <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/70">
        {article.image_url && (
          <div className="max-h-[400px] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image_url}
              alt={article.title}
              className="h-full max-h-[400px] w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6 p-6 sm:p-10">
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="green" className="text-xs">
                {topicTag}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(article.published_at)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {readMins} min read
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                <Eye className="h-3.5 w-3.5" />
                {article.views_count} views
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="h-8 gap-1.5 text-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4a9d23]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </Button>
          </div>

          {/* Title & Summary */}
          <div className="space-y-3">
            <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-[#0a2a4a] sm:text-4xl dark:text-white">
              {article.title}
            </h1>
            {article.summary && (
              <p className="border-l-4 border-[#4a9d23] bg-slate-50 py-3 pr-4 pl-4 text-sm leading-relaxed font-medium text-slate-700 sm:text-base dark:bg-slate-800/60 dark:text-slate-200">
                {article.summary}
              </p>
            )}
          </div>

          {/* Author Strip */}
          {article.author?.full_name && (
            <div className="flex items-center gap-3 border-y border-slate-100 py-4 dark:border-slate-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0a2a4a]/10 text-[#0a2a4a] dark:bg-[#4a9d23]/20 dark:text-[#84dc5b]">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {article.author.full_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {article.author.headline || "FAF Regulatory Editorial Team"}
                </p>
              </div>
            </div>
          )}

          {/* Body Content */}
          <div className="space-y-4 text-sm leading-7 whitespace-pre-line text-slate-700 sm:text-base dark:text-slate-300">
            {article.content}
          </div>
        </div>
      </article>

      {/* Related Advisories */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0a2a4a] dark:text-white">
            More Regulatory Updates
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-[#4a9d23] hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-[#4a9d23]">
                    {NewsService.inferTopicTag(item)}
                  </span>
                  <h3 className="line-clamp-2 text-sm font-bold text-[#0a2a4a] group-hover:text-[#4a9d23] dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#0a2a4a] dark:text-slate-400">
                  Read advisory
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
