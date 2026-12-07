"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { Badge } from "@components/ui/badge";
import { Dialog } from "@components/ui/dialog";
import { useAuth } from "@hooks/use-auth";
import type { NewsStatus } from "@app-types/database.types";
import { NewsService, type FullNewsArticle } from "@services/newsService";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NewsManagementPage() {
  const { user } = useAuth();
  const [articles, setArticles] = React.useState<FullNewsArticle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<NewsStatus | "all">("all");
  const [search, setSearch] = React.useState("");

  // Modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingArticle, setEditingArticle] = React.useState<FullNewsArticle | null>(null);
  const [title, setTitle] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [content, setContent] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [status, setStatus] = React.useState<NewsStatus>("published");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadArticles = React.useCallback(async () => {
    setLoading(true);
    const data = await NewsService.getAllNewsAdmin({
      status: statusFilter,
      search,
    });
    setArticles(data);
    setLoading(false);
  }, [statusFilter, search]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void loadArticles();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadArticles]);

  const openCreateModal = () => {
    setEditingArticle(null);
    setTitle("");
    setSummary("");
    setContent("");
    setImageUrl("");
    setStatus("published");
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (article: FullNewsArticle) => {
    setEditingArticle(article);
    setTitle(article.title);
    setSummary(article.summary ?? "");
    setContent(article.content);
    setImageUrl(article.image_url ?? "");
    setStatus(article.status);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Title and full content are required.");
      return;
    }
    if (!editingArticle && !user?.id) {
      setError("You must be signed in as an admin to publish articles.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (editingArticle) {
        await NewsService.updateArticle(editingArticle.id, {
          title,
          summary,
          content,
          image_url: imageUrl,
          status,
        });
      } else {
        await NewsService.createArticle({
          author_id: user!.id,
          title,
          summary,
          content,
          image_url: imageUrl,
          status,
        });
      }
      setModalOpen(false);
      await loadArticles();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (article: FullNewsArticle) => {
    const nextStatus: NewsStatus = article.status === "published" ? "draft" : "published";
    try {
      await NewsService.updateArticle(article.id, { status: nextStatus });
      await loadArticles();
    } catch (err: unknown) {
      console.error("[AdminNews] Toggle status failed:", err);
    }
  };

  const handleDelete = async (article: FullNewsArticle) => {
    const confirmed = window.confirm(`Delete "${article.title}"? This will remove it from /news.`);
    if (!confirmed) return;
    try {
      await NewsService.deleteArticle(article.id);
      await loadArticles();
    } catch (err: unknown) {
      console.error("[AdminNews] Delete failed:", err);
    }
  };

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const totalViews = articles.reduce((sum, a) => sum + (a.views_count || 0), 0);

  return (
    <div className="animate-in fade-in mx-auto max-w-6xl space-y-6 duration-500">
      {/* Header */}
      <div>
        <Link
          href="/admin"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#0a2a4a]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Operations Centre
        </Link>
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-[#0a2a4a]">
              News &amp; Regulatory Advisories
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Publish FSSAI notifications, NABL 17025 updates, and industry announcements to{" "}
              <Link href="/news" className="font-semibold text-[#4a9d23] hover:underline">
                /news
              </Link>
              .
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadArticles()}
              className="h-8 gap-1.5 bg-white text-slate-600"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={openCreateModal}
              className="h-8 gap-1.5 bg-[#4a9d23] font-semibold text-white hover:bg-[#3d831c]"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Article
            </Button>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Articles</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{articles.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Published</p>
          <p className="mt-1 text-2xl font-black text-[#4a9d23] tabular-nums">{publishedCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Drafts</p>
          <p className="mt-1 text-2xl font-black text-amber-600 tabular-nums">{draftCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Views</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{totalViews}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "published", "draft", "archived"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                statusFilter === tab
                  ? "bg-[#0a2a4a] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Articles List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center space-y-3 rounded-xl border border-slate-200 bg-white px-4 py-16 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
            <Newspaper className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-base font-bold text-[#0a2a4a]">No articles yet</p>
          <p className="max-w-sm text-sm text-slate-500">
            Publish your first FSSAI notification, NABL advisory, or industry news update.
          </p>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="mt-2 gap-1.5 bg-[#4a9d23] text-white hover:bg-[#3d831c]"
          >
            <Plus className="h-4 w-4" /> Publish Article
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {articles.map((article) => {
            const statusClass =
              article.status === "published"
                ? "bg-[#eef8e8] text-[#266d00]"
                : article.status === "draft"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600";

            return (
              <div
                key={article.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 md:flex-row md:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusClass}`}
                    >
                      {article.status}
                    </span>
                    <Badge variant="outline" className="text-[11px]">
                      {NewsService.inferTopicTag(article)}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Calendar className="h-3 w-3" />
                      {formatDate(article.published_at)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Eye className="h-3 w-3" />
                      {article.views_count}
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-bold text-[#0a2a4a]">{article.title}</h3>
                  {article.summary && (
                    <p className="line-clamp-1 text-xs text-slate-500">{article.summary}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {article.status === "published" && (
                    <Link href={`/news/${article.slug}`} target="_blank">
                      <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleTogglePublish(article)}
                    className="h-8 text-xs"
                  >
                    {article.status === "published" ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(article)}
                    className="h-8 gap-1 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleDelete(article)}
                    className="h-8 gap-1 border-red-200 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingArticle ? "Edit Regulatory Article" : "Publish Regulatory Article"}
        description="Published articles immediately appear on the public /news feed."
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Article Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. FSSAI Revises Maximum Residue Limits (MRL) for Export Spices"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Short Summary
            </label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-line executive summary shown on news cards..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NewsStatus)}
                className="border-input bg-background flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#4a9d23] focus-visible:outline-none"
              >
                <option value="published">Published (Live on /news)</option>
                <option value="draft">Draft (Admin only)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cover Image URL (Optional)
              </label>
              <Input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Regulatory Content *
            </label>
            <Textarea
              required
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full advisory, compliance deadlines, clause references, and testing guidance..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-[#4a9d23] text-white hover:bg-[#3d831c]"
            >
              {submitting
                ? "Saving..."
                : editingArticle
                  ? "Save Changes"
                  : status === "published"
                    ? "Publish Now"
                    : "Save Draft"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
