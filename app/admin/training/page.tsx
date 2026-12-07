"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Edit3,
  ExternalLink,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { Badge } from "@components/ui/badge";
import { Dialog } from "@components/ui/dialog";
import { useAuth } from "@hooks/use-auth";
import type { CourseLevel, CourseStatus } from "@app-types/database.types";
import { CourseService, type FullCourse } from "@services/courseService";

export default function TrainingManagementPage() {
  const { user } = useAuth();
  const [courses, setCourses] = React.useState<FullCourse[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<CourseStatus | "all">("all");
  const [search, setSearch] = React.useState("");

  // Modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingCourse, setEditingCourse] = React.useState<FullCourse | null>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [level, setLevel] = React.useState<CourseLevel>("intermediate");
  const [durationHours, setDurationHours] = React.useState("4");
  const [price, setPrice] = React.useState("0");
  const [coverImageUrl, setCoverImageUrl] = React.useState("");
  const [status, setStatus] = React.useState<CourseStatus>("published");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadCourses = React.useCallback(async () => {
    setLoading(true);
    const data = await CourseService.getAllCoursesAdmin({
      status: statusFilter,
      search,
    });
    setCourses(data);
    setLoading(false);
  }, [statusFilter, search]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void loadCourses();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadCourses]);

  const openCreateModal = () => {
    setEditingCourse(null);
    setTitle("");
    setDescription("");
    setLevel("intermediate");
    setDurationHours("4");
    setPrice("0");
    setCoverImageUrl("");
    setStatus("published");
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (course: FullCourse) => {
    setEditingCourse(course);
    setTitle(course.title);
    setDescription(course.description);
    setLevel(CourseService.normalizeLevel(course.level));
    setDurationHours(String(course.duration_hours ?? 0));
    setPrice(String(course.price ?? 0));
    setCoverImageUrl(course.cover_image_url ?? "");
    setStatus(course.status);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Course title and description are required.");
      return;
    }
    if (!editingCourse && !user?.id) {
      setError("You must be signed in as an admin to create a course.");
      return;
    }

    const parsedHours = parseFloat(durationHours);
    const parsedPrice = parseFloat(price);

    setSubmitting(true);
    setError(null);
    try {
      if (editingCourse) {
        await CourseService.updateCourse(editingCourse.id, {
          title,
          description,
          level,
          durationHours: Number.isFinite(parsedHours) ? parsedHours : 0,
          price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
          coverImageUrl,
          status,
        });
      } else {
        await CourseService.createCourse({
          instructorId: user!.id,
          title,
          description,
          level,
          durationHours: Number.isFinite(parsedHours) ? parsedHours : 0,
          price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
          thumbnailUrl: coverImageUrl,
          status,
        });
      }
      setModalOpen(false);
      await loadCourses();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save course.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (course: FullCourse) => {
    const nextStatus: CourseStatus = course.status === "published" ? "draft" : "published";
    try {
      await CourseService.updateCourse(course.id, { status: nextStatus });
      await loadCourses();
    } catch (err: unknown) {
      console.error("[AdminTraining] Toggle status failed:", err);
    }
  };

  const handleDelete = async (course: FullCourse) => {
    const confirmed = window.confirm(
      `Delete "${course.title}"? It will be removed from the public /training catalog.`,
    );
    if (!confirmed) return;
    try {
      await CourseService.deleteCourse(course.id);
      await loadCourses();
    } catch (err: unknown) {
      console.error("[AdminTraining] Delete failed:", err);
    }
  };

  const publishedCount = courses.filter((c) => c.status === "published").length;
  const draftCount = courses.filter((c) => c.status === "draft").length;
  const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollments_count || 0), 0);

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
              Training &amp; Certification Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Publish ISO 17025, FSSAI exam prep, and instrumentation courses to{" "}
              <Link href="/training" className="font-semibold text-[#4a9d23] hover:underline">
                /training
              </Link>
              .
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadCourses()}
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
              <Plus className="h-3.5 w-3.5" /> Add Course
            </Button>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Total Courses</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{courses.length}</p>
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
          <p className="text-xs font-semibold text-slate-500">Total Enrollments</p>
          <p className="mt-1 text-2xl font-black text-[#0a2a4a] tabular-nums">{totalEnrollments}</p>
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
            placeholder="Search courses..."
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Course List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center space-y-3 rounded-xl border border-slate-200 bg-white px-4 py-16 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
            <GraduationCap className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-base font-bold text-[#0a2a4a]">No training courses yet</p>
          <p className="max-w-sm text-sm text-slate-500">
            Create your first ISO 17025, FSSAI exam prep, or HPLC/LC-MS/MS certification course.
          </p>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="mt-2 gap-1.5 bg-[#4a9d23] text-white hover:bg-[#3d831c]"
          >
            <Plus className="h-4 w-4" /> Add First Course
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {courses.map((course) => {
            const statusClass =
              course.status === "published"
                ? "bg-[#eef8e8] text-[#266d00]"
                : course.status === "draft"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600";

            const priceLabel =
              course.price && course.price > 0
                ? `₹${Number(course.price).toLocaleString("en-IN")}`
                : "Free";

            return (
              <div
                key={course.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 md:flex-row md:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusClass}`}
                    >
                      {course.status}
                    </span>
                    <Badge variant="outline" className="text-[11px] capitalize">
                      {course.level}
                    </Badge>
                    <span className="text-xs font-semibold text-[#0a2a4a]">{priceLabel}</span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      {course.duration_hours} hrs
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Users className="h-3 w-3" />
                      {course.enrollments_count} enrolled
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-bold text-[#0a2a4a]">{course.title}</h3>
                  <p className="line-clamp-1 text-xs text-slate-500">{course.description}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {course.status === "published" && (
                    <Link href={`/training/${course.slug || course.id}`} target="_blank">
                      <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleTogglePublish(course)}
                    className="h-8 text-xs"
                  >
                    {course.status === "published" ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(course)}
                    className="h-8 gap-1 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleDelete(course)}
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
        title={editingCourse ? "Edit Training Course" : "Add Training Course"}
        description="Published courses appear immediately on the public /training catalog."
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
              Course Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. ISO/IEC 17025:2017 Internal Auditor Certification Masterclass"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className="border-input bg-background flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#4a9d23] focus-visible:outline-none"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Duration (Hours)
              </label>
              <Input
                type="number"
                min="0"
                step="0.5"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                placeholder="4"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Price (INR, 0 = Free)
              </label>
              <Input
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CourseStatus)}
                className="border-input bg-background flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#4a9d23] focus-visible:outline-none"
              >
                <option value="published">Published (Live on /training)</option>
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
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Curriculum &amp; Course Description *
            </label>
            <Textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail learning outcomes, ISO 17025 clauses, practical laboratory exercises, and certification criteria..."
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
                : editingCourse
                  ? "Save Changes"
                  : status === "published"
                    ? "Publish Course"
                    : "Save Draft"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
