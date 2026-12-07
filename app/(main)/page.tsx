"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowBigUp,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  FileText,
  Flame,
  Lock,
  MessageSquare,
  Plus,
  Share2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@components/ui/button";
import { useAuth } from "@hooks/use-auth";
import { ForumService, type FullForumPost } from "@services/forumService";

const SAMPLE_TEASER_POSTS = [
  {
    id: "preview-1",
    community: "f/LC-MS-MS",
    author: "u/LabLead_Analyst",
    time: "3h ago",
    title: "QuEChERS d-SPE cleanup to fix phospholipid matrix suppression in spices",
    flairs: [
      { label: "Verified Protocol", style: "bg-[#4a9d23] text-white" },
      { label: "Method Validation", style: "bg-slate-100 text-slate-700" },
    ],
    excerpt:
      "We optimized a 150 mg C18/PSA ratio with graphitized carbon black for turmeric and chili matrices, cutting ion suppression from 42% down to under 9% across 180 pesticides...",
    attachment: "SOP-LCMS-Spices-v2.1.pdf · 1.4 MB",
    votes: 64,
    comments: 24,
  },
  {
    id: "preview-2",
    community: "f/FSSAI-Regulations",
    author: "u/RegCompliance",
    time: "5h ago",
    title: "Revised FSSAI MRL compliance timelines for ethylene oxide in export spice consignments",
    flairs: [
      { label: "ISO 17025", style: "bg-[#4a9d23] text-white" },
      { label: "FSSAI Alert", style: "bg-[#eaf1ff] text-[#0a2a4a]" },
    ],
    excerpt:
      "New amendment clarifies testing cut-offs and mandatory NABL-accredited COA fields for EU-bound culinary herb shipments starting next quarter...",
    attachment: null,
    votes: 42,
    comments: 15,
  },
  {
    id: "preview-3",
    community: "f/NABL-17025",
    author: "u/AuditAssessor_IN",
    time: "8h ago",
    title: "Structuring measurement uncertainty budgets for AAS heavy-metal testing under Clause 7.6",
    flairs: [
      { label: "Q&A", style: "bg-slate-100 text-slate-700" },
      { label: "Solved", style: "bg-[#eef8e8] text-[#266d00]" },
    ],
    excerpt:
      "Sharing our approved Ishikawa fishbone breakdown and Type A / Type B uncertainty template that passed last week's NABL surveillance audit with zero NCs.",
    attachment: null,
    votes: 89,
    comments: 31,
  },
];

type FeedSort = "trending" | "latest" | "most_liked" | "unanswered";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sortBy, setSortBy] = React.useState<FeedSort>("trending");
  const [posts, setPosts] = React.useState<FullForumPost[]>([]);
  const [loadingPosts, setLoadingPosts] = React.useState(false);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    async function loadFeed() {
      setLoadingPosts(true);
      const data = await ForumService.getPosts({ sortBy, limit: 20 });
      if (active) {
        setPosts(data);
        setLoadingPosts(false);
      }
    }
    void loadFeed();
    return () => {
      active = false;
    };
  }, [isAuthenticated, sortBy]);

  // OPTION 2: Public Visitor View — Blurred Reddit Feed Teaser + Frosted Lock Overlay
  if (!isLoading && !isAuthenticated) {
    return (
      <div className="space-y-4">
        {/* Sort Bar (visual context) */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5">
            {["Hot", "New", "Top", "Unanswered"].map((tab, i) => (
              <span
                key={tab}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  i === 0
                    ? "bg-[#e8eef5] text-[#0a2a4a] dark:bg-slate-800 dark:text-white"
                    : "text-slate-500"
                }`}
              >
                {tab}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#eef8e8] px-2.5 py-1 text-[11px] font-semibold text-[#266d00]">
            <Lock className="h-3 w-3" /> Invite-Only Feed
          </span>
        </div>

        {/* Blurred Teaser Stack + Frosted Lock Card */}
        <div className="relative">
          {/* Blurred sample posts */}
          <div
            aria-hidden="true"
            className="pointer-events-none space-y-4 select-none blur-[5px] opacity-85"
          >
            {SAMPLE_TEASER_POSTS.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-[#0a2a4a] dark:text-white">{post.community}</span>
                  <span>· Posted by {post.author}</span>
                  <BadgeCheck className="h-3.5 w-3.5 text-[#4a9d23]" />
                  <span>· {post.time}</span>
                </div>
                <h2 className="text-lg leading-snug font-bold text-slate-900 dark:text-white">
                  {post.title}
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {post.flairs.map((flair) => (
                    <span
                      key={flair.label}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${flair.style}`}
                    >
                      {flair.label}
                    </span>
                  ))}
                </div>
                <p className="mt-2.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                  {post.excerpt}
                </p>
                {post.attachment && (
                  <div className="mt-3 inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
                    <FileText className="h-4 w-4 text-red-500" />
                    <span className="font-mono">{post.attachment}</span>
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eef8e8] px-3 py-1.5 text-[#266d00]">
                    <ArrowBigUp className="h-4 w-4" /> {post.votes}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
                    <MessageSquare className="h-3.5 w-3.5" /> {post.comments} Comments
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1.5">
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1.5">
                    <Bookmark className="h-3.5 w-3.5" /> Save
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Centered Frosted Lock Overlay */}
          <div className="absolute inset-0 flex items-start justify-center px-4 pt-12 sm:pt-20">
            <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/95 p-8 text-center shadow-2xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a2a4a] text-[#84dc5b] shadow-md">
                <Lock className="h-6 w-6" />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8e8] px-3 py-1 text-[11px] font-bold tracking-wider text-[#266d00] uppercase">
                <Sparkles className="h-3 w-3" /> Invite-Only Laboratory Community
              </span>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a2a4a] dark:text-white">
                Unlock Verified Food Analyst Discussions
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Join 5,000+ food analysts and 1,000+ NABL-accredited labs troubleshooting LC-MS/MS,
                ISO 17025 audits, and FSSAI regulations.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link href="/request-invite" className="w-full sm:w-auto">
                  <Button variant="navy" size="lg" className="w-full gap-2 rounded-full">
                    Request an Invitation <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full rounded-full">
                    Sign In
                  </Button>
                </Link>
              </div>

              <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                You can browse{" "}
                <Link href="/news" className="font-semibold text-[#4a9d23] hover:underline">
                  Regulatory News
                </Link>
                ,{" "}
                <Link href="/resources" className="font-semibold text-[#4a9d23] hover:underline">
                  SOP Library
                </Link>
                , and{" "}
                <Link href="/training" className="font-semibold text-[#4a9d23] hover:underline">
                  Training
                </Link>{" "}
                freely without an account.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED MEMBER VIEW — Live Reddit-Style Technical Discussion Feed
  return (
    <div className="space-y-4">
      {/* Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "trending", label: "Hot", icon: Flame },
              { id: "latest", label: "New", icon: Sparkles },
              { id: "most_liked", label: "Top", icon: TrendingUp },
              { id: "unanswered", label: "Unanswered", icon: MessageSquare },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = sortBy === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortBy(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#e8eef5] text-[#0a2a4a] dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <Link href="/forum/create">
          <Button
            size="sm"
            className="h-8 gap-1 rounded-full bg-[#4a9d23] px-3.5 text-xs font-bold text-white hover:bg-[#3d831c]"
          >
            <Plus className="h-3.5 w-3.5" /> New Post
          </Button>
        </Link>
      </div>

      {/* Live Feed */}
      {loadingPosts ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-[#0a2a4a] dark:text-white">
            Start the first technical discussion
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ask a lab troubleshooting question, share a validated protocol, or discuss FSSAI/NABL
            compliance.
          </p>
          <Link href="/forum/create" className="mt-5 inline-block">
            <Button variant="green" className="gap-1.5 rounded-full">
              <Plus className="h-4 w-4" /> Create Post
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const authorName = post.author?.full_name || "Verified Analyst";
            const categoryLabel = post.category?.name
              ? `f/${post.category.slug}`
              : "f/Food-Analysis";

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-[#0a2a4a] dark:text-[#84dc5b]">
                    {categoryLabel}
                  </span>
                  <span>·</span>
                  <span>Posted by {authorName}</span>
                  <BadgeCheck className="h-3.5 w-3.5 text-[#4a9d23]" />
                  <span>· {formatRelativeTime(post.created_at)}</span>
                </div>

                <Link href={`/forum/${post.slug}`} className="group block">
                  <h2 className="text-lg leading-snug font-bold text-slate-900 transition-colors group-hover:text-[#4a9d23] dark:text-white">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {post.content}
                  </p>
                </Link>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Link
                    href={`/forum/${post.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#eef8e8] px-3 py-1.5 text-[#266d00] transition-colors hover:bg-[#dff2d4] dark:bg-[#1b5200]/60 dark:text-[#84dc5b]"
                  >
                    <ArrowBigUp className="h-4 w-4" />
                    <span className="font-mono tabular-nums">{post.likes_count ?? 0}</span>
                  </Link>

                  <Link
                    href={`/forum/${post.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{post.comments_count ?? 0} Comments</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
