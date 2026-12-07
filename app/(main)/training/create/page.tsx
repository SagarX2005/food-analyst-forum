"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, ArrowLeft, PlusCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { Select } from "@components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@components/ui/card";
import { CourseService } from "@services/courseService";
import { useAuth } from "@hooks/use-auth";

export default function CreateCoursePage() {
  const router = useRouter();
  const { user, role, isLoading } = useAuth();
  const canCreateCourse = role === "Recruiter" || role === "Super Admin";

  const [title, setTitle] = React.useState("");
  const [level, setLevel] = React.useState("intermediate");
  const [duration, setDuration] = React.useState("240");
  const [description, setDescription] = React.useState("");

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="text-muted-foreground mx-auto max-w-4xl py-16 text-center text-sm">
        Checking permissions...
      </div>
    );
  }

  if (!user || !canCreateCourse) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-[#0a2a4a] dark:text-white">
          Restricted to Recruiters &amp; Super Admins
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Only verified Recruiters and Super Admins can create and publish certification courses on
          Food Analyst Forum.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/training">
            <Button variant="outline">Back to Training</Button>
          </Link>
          {user && (
            <Link href="/apply-recruiter">
              <Button variant="navy">Apply as Verified Recruiter</Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError(null);
      const course = await CourseService.createCourse({
        instructorId: user.id,
        title,
        description,
        level,
        duration: parseInt(duration, 10) || 180,
      });

      router.push(`/training/${course.slug || course.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to publish course";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-4">
      <div>
        <Link
          href="/training"
          className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-[#4a9d23] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Portal
        </Link>
        <h1 className="dark:text-foreground flex items-center gap-2 text-3xl font-extrabold text-[#0a2a4a]">
          <PlusCircle className="h-7 w-7 text-[#4a9d23]" /> Create Professional Certification Course
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Publish accredited laboratory training modules, ISO 17025 audit guides, or HPLC method
          masterclasses.
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl border p-4 text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="dark:text-foreground flex items-center gap-2 text-lg text-[#0a2a4a]">
              <GraduationCap className="h-5 w-5 text-[#4a9d23]" /> Course Scope &amp; Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-foreground mb-1 block text-xs font-bold tracking-wider uppercase">
                Course Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. ISO 17025:2017 Internal Auditor Certification Masterclass"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-foreground mb-1 block text-xs font-bold tracking-wider uppercase">
                  Difficulty Level
                </label>
                <Select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  options={[
                    { value: "beginner", label: "Beginner Analyst" },
                    { value: "intermediate", label: "Intermediate" },
                    { value: "advanced", label: "Advanced Lead Auditor" },
                  ]}
                />
              </div>

              <div>
                <label className="text-foreground mb-1 block text-xs font-bold tracking-wider uppercase">
                  Estimated Total Duration (Minutes)
                </label>
                <Input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="240"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-foreground mb-1 block text-xs font-bold tracking-wider uppercase">
                Course Description &amp; Learning Outcomes
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail what students will learn, ISO clauses covered, practical laboratory exercises, and certificate criteria..."
                rows={6}
                required
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="green"
                size="lg"
                disabled={isSubmitting}
                className="shadow-md"
              >
                {isSubmitting ? "Publishing Course..." : "Publish Certification Course"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
