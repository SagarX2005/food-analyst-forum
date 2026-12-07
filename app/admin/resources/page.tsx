"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  FolderPlus,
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
import type { AccessLevel } from "@app-types/database.types";
import {
  ResourceService,
  type FullResource,
  type ResourceCategoryRow,
} from "@services/resourceService";

export default function ResourcesManagementPage() {
  const { user } = useAuth();
  const [resources, setResources] = React.useState<FullResource[]>([]);
  const [categories, setCategories] = React.useState<ResourceCategoryRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [accessFilter, setAccessFilter] = React.useState<AccessLevel | "all">("all");
  const [search, setSearch] = React.useState("");

  // Resource Create/Edit Modal
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingResource, setEditingResource] = React.useState<FullResource | null>(null);
  const [title, setTitle] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [fileUrl, setFileUrl] = React.useState("");
  const [accessLevel, setAccessLevel] = React.useState<AccessLevel>("public");
  const [description, setDescription] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Category Create Modal
  const [catModalOpen, setCatModalOpen] = React.useState(false);
  const [catName, setCatName] = React.useState("");
  const [catDesc, setCatDesc] = React.useState("");
  const [catSubmitting, setCatSubmitting] = React.useState(false);
  const [catError, setCatError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    const [resData, catData] = await Promise.all([
      ResourceService.getAllResourcesAdmin({ accessLevel: accessFilter, search }),
      ResourceService.getCategories(),
    ]);
    setResources(resData);
    setCategories(catData);
    setLoading(false);
  }, [accessFilter, search]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreateModal = () => {
    setEditingResource(null);
    setTitle("");
    setCategoryId(categories[0]?.id ?? "");
    setFileUrl("");
    setAccessLevel("public");
    setDescription("");
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (res: FullResource) => {
    setEditingResource(res);
    setTitle(res.title);
    setCategoryId(res.category_id);
    setFileUrl(res.file_url);
    setAccessLevel(res.access_level);
    setDescription(res.description ?? "");
    setError(null);
    setModalOpen(true);
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !fileUrl.trim()) {
      setError("Title and document URL are required.");
      return;
    }
    if (!categoryId) {
      setError("Create or select a category first.");
      return;
    }
    if (!editingResource && !user?.id) {
      setError("You must be signed in as an admin to add a resource.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (editingResource) {
        await ResourceService.updateResource(editingResource.id, {
          title,
          categoryId,
          fileUrl,
          accessLevel,
          description,
        });
      } else {
        await ResourceService.createResource({
          uploaderId: user!.id,
          categoryId,
          title,
          description,
          fileUrl,
          accessLevel,
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save resource.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      setCatError("Category name is required.");
      return;
    }
    setCatSubmitting(true);
    setCatError(null);
    try {
      const created = await ResourceService.createCategory({
        name: catName,
        description: catDesc,
      });
      setCatName("");
      setCatDesc("");
      setCatModalOpen(false);
      await loadData();
      setCategoryId(created.id);
    } catch (err: unknown) {
      setCatError(err instanceof Error ? err.message : "Failed to create category.");
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleDelete = async (res: FullResource) => {
    const confirmed = window.confirm(
      `Delete "${res.title}"? It will be removed from /resources.`,
    );
    if (!confirmed) return;
    try {
      await ResourceService.deleteResource(res.id);
      await loadData();
    } catch (err: unknown) {
      console.error("[AdminResources] Delete failed:", err);
    }
  };

  const publicCount = resources.filter((r) => r.access_level === "public").length;
  const membersOnlyCount = resources.filter((r) => r.access_level !== "public").length;
  const totalDownloads = resources.reduce((sum, r) => sum + (r.downloads_count || 0), 0);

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
              SOP Library &amp; Resource Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage SOPs, ISO 17025 templates, and categories published on{" "}
              <Link href="/resources" className="font-semibold text-[#4a9d23] hover:underline">
                /resources
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadData()}
              className="h-8 gap-1.5 bg-white text-slate-600"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCatError(null);
                setCatModalOpen(true);
              }}
              className="h-8 gap-1.5 bg-white text-[#0a2a4a]"
            >
              <FolderPlus className="h-3.5 w-3.5" /> Add Category
            </Button>
            <Button
              size="sm"
              onClick={openCreateModal}
              className="h-8 gap-1.5 bg-[#4a9d23] font-semibold text-white hover:bg-[#3d831c]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Resource
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Resources</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{resources.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Public SOPs</p>
          <p className="mt-1 text-2xl font-black text-[#4a9d23] tabular-nums">{publicCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Members Only</p>
          <p className="mt-1 text-2xl font-black text-amber-600 tabular-nums">{membersOnlyCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Downloads</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{totalDownloads}</p>
        </div>
      </div>

      {/* Categories Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            Resource Categories ({categories.length})
          </p>
          {categories.length === 0 && (
            <span className="text-xs font-semibold text-amber-600">
              Create at least one category before adding SOPs
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.length === 0 ? (
            <p className="text-xs text-slate-400">No categories yet.</p>
          ) : (
            categories.map((cat) => (
              <Badge key={cat.id} variant="outline" className="px-3 py-1 text-xs">
                {cat.name}
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "public", "authenticated", "restricted"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setAccessFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                accessFilter === tab
                  ? "bg-[#0a2a4a] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab === "authenticated" ? "Members Only" : tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SOPs and documents..."
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Resources List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="flex flex-col items-center justify-center space-y-3 rounded-xl border border-slate-200 bg-white px-4 py-16 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
            <FileText className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-base font-bold text-[#0a2a4a]">No SOP resources yet</p>
          <p className="max-w-sm text-sm text-slate-500">
            Add SOPs, ISO 17025 uncertainty spreadsheets, or FSSAI manuals to populate /resources.
          </p>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="mt-2 gap-1.5 bg-[#4a9d23] text-white hover:bg-[#3d831c]"
          >
            <Plus className="h-4 w-4" /> Add First Resource
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {resources.map((res) => {
            const accessClass =
              res.access_level === "public"
                ? "bg-[#eef8e8] text-[#266d00]"
                : res.access_level === "authenticated"
                  ? "bg-blue-50 text-[#0a2a4a]"
                  : "bg-amber-50 text-amber-700";

            return (
              <div
                key={res.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 md:flex-row md:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${accessClass}`}
                    >
                      {res.access_level === "authenticated" ? "Members Only" : res.access_level}
                    </span>
                    {res.category?.name && (
                      <Badge variant="outline" className="text-[11px]">
                        {res.category.name}
                      </Badge>
                    )}
                    <span className="font-mono text-[11px] uppercase text-slate-400">
                      {res.file_format || "PDF"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Download className="h-3 w-3" />
                      {res.downloads_count}
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-bold text-[#0a2a4a]">{res.title}</h3>
                  {res.description && (
                    <p className="line-clamp-1 text-xs text-slate-500">{res.description}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link href={`/resources/${res.id}`} target="_blank">
                    <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(res)}
                    className="h-8 gap-1 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleDelete(res)}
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

      {/* Create / Edit Resource Modal */}
      <Dialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingResource ? "Edit SOP Resource" : "Add SOP / Resource Document"}
        description="Public resources appear to all visitors on /resources; Members Only resources require login."
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
      >
        <form onSubmit={handleSaveResource} className="space-y-4 pt-2">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Document Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. ISO 17025 Measurement Uncertainty Calculation Template (Excel)"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="border-input bg-background flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#4a9d23] focus-visible:outline-none"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Access Level
              </label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value as AccessLevel)}
                className="border-input bg-background flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#4a9d23] focus-visible:outline-none"
              >
                <option value="public">Public (Visible to everyone)</option>
                <option value="authenticated">Members Only (FAF users)</option>
                <option value="restricted">Restricted (Admins only)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Document File URL (PDF / DOCX / XLSX) *
            </label>
            <Input
              required
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="https://.../sop-document.pdf"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope, analytical method, NABL/FSSAI reference, and applicability..."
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
              {submitting ? "Saving..." : editingResource ? "Save Changes" : "Publish Resource"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Create Category Modal */}
      <Dialog
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Create Resource Category"
        description="Organize SOPs, templates, and regulatory manuals."
      >
        <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
          {catError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {catError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Category Name *
            </label>
            <Input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. SOPs & Test Methods"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description (Optional)
            </label>
            <Input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Validated laboratory operating procedures"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCatModalOpen(false)}
              disabled={catSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={catSubmitting}
              className="bg-[#0a2a4a] text-white hover:bg-[#153e6b]"
            >
              {catSubmitting ? "Creating..." : "Create Category"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
