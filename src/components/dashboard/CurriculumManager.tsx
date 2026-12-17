"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { CourseSection, LessonItem } from "@/types/course.type";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SectionWithLessons extends CourseSection {
  lessons: LessonItem[];
}

export function CurriculumManager({ courseId }: { courseId: string }) {
  const router = useRouter();
  const { user, isPending } = useAuth();

  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionDesc, setNewSectionDesc] = useState("");
  const [addingSection, setAddingSection] = useState(false);

  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionTitle, setEditSectionTitle] = useState("");

  const [activeLessonSectionId, setActiveLessonSectionId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonDuration, setLessonDuration] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [savingLesson, setSavingLesson] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  const fetcher = useCallback(async () => {
    const sections = await courseService.getCourseSections(courseId);
    const enriched = await Promise.all(
      sections.map(async (sec) => {
        const sId = getEntityId(sec);
        const lessons =
          sec.lessons ??
          (sId
            ? await courseService.getSectionLessons(sId).catch(() => [])
            : []);
        return { ...sec, lessons };
      }),
    );
    return enriched;
  }, [courseId]);

  const {
    data: sections,
    loading,
    error,
    reload,
  } = useAsyncData<SectionWithLessons[]>(
    fetcher,
    [],
    "Unable to load curriculum sections.",
  );

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    setAddingSection(true);
    try {
      await courseService.createSection(courseId, {
        title: newSectionTitle.trim(),
        description: newSectionDesc.trim() || undefined,
        order: sections.length + 1,
      });
      toast.success("Section added");
      setNewSectionTitle("");
      setNewSectionDesc("");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add section");
    } finally {
      setAddingSection(false);
    }
  };

  const handleUpdateSection = async (sectionId: string) => {
    if (!editSectionTitle.trim()) return;
    try {
      await courseService.updateSection(sectionId, {
        title: editSectionTitle.trim(),
      });
      toast.success("Section updated");
      setEditingSectionId(null);
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update section",
      );
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm("Delete this section?")) return;
    try {
      await courseService.deleteSection(sectionId);
      toast.success("Section deleted");
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete section",
      );
    }
  };

  const resetLessonForm = () => {
    setActiveLessonSectionId(null);
    setEditingLessonId(null);
    setLessonTitle("");
    setLessonVideoUrl("");
    setLessonDuration("");
    setLessonContent("");
  };

  const handleSaveLesson = async (e: React.FormEvent, sectionId: string) => {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    setSavingLesson(true);

    const payload = {
      title: lessonTitle.trim(),
      videoUrl: lessonVideoUrl.trim() ? lessonVideoUrl.trim() : null,
      duration: lessonDuration ? Number(lessonDuration) : undefined,
      content: lessonContent.trim() || undefined,
    };

    try {
      if (editingLessonId) {
        await courseService.updateLesson(editingLessonId, payload);
        toast.success("Lesson updated");
      } else {
        await courseService.createLesson(sectionId, payload);
        toast.success("Lesson added");
      }
      resetLessonForm();
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save lesson");
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Delete this lesson?")) return;
    try {
      await courseService.deleteLesson(lessonId);
      toast.success("Lesson deleted");
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete lesson",
      );
    }
  };

  if (isPending || loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard?tab=my-courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Courses
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Curriculum Builder
          </h1>
          <p className="text-sm text-muted-foreground">
            Organize sections and lessons for your course.
          </p>
        </div>
      </div>

      {/* Add Section Form */}
      <Card className="border bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-base">Add New Section</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddSection} className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Input
                placeholder="Section title (e.g. Getting Started)"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-5">
              <Input
                placeholder="Short description (optional)"
                value={newSectionDesc}
                onChange={(e) => setNewSectionDesc(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                type="submit"
                disabled={addingSection || !newSectionTitle.trim()}
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {addingSection ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Add
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {error ? (
        <Card className="border bg-white py-8 text-center shadow-xs">
          <CardContent className="space-y-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={reload}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : sections.length === 0 ? (
        <Card className="border bg-white py-12 text-center shadow-xs">
          <CardContent className="space-y-2">
            <BookOpen className="mx-auto h-9 w-9 text-muted-foreground" />
            <h2 className="text-base font-semibold text-slate-900">
              No sections yet
            </h2>
            <p className="text-sm text-muted-foreground">
              Create your first section above, then add lessons inside it.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sections.map((section, sIdx) => {
            const sectionId = getEntityId(section);
            const isEditingSec = editingSectionId === sectionId;
            const isAddingLessonHere = activeLessonSectionId === sectionId;

            return (
              <Card
                key={getItemKey(section, sIdx, "sec")}
                className="border bg-white shadow-xs"
              >
                <CardHeader className="flex flex-row items-center justify-between gap-3 border-b pb-3">
                  {isEditingSec ? (
                    <div className="flex flex-1 items-center gap-2">
                      <Input
                        value={editSectionTitle}
                        onChange={(e) => setEditSectionTitle(e.target.value)}
                        className="max-w-sm"
                      />
                      <Button
                        size="sm"
                        onClick={() => handleUpdateSection(sectionId)}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingSectionId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <CardTitle className="text-base">
                        {sIdx + 1}. {section.title}
                      </CardTitle>
                      {section.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {section.description}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setActiveLessonSectionId(sectionId);
                        setEditingLessonId(null);
                        setLessonTitle("");
                        setLessonVideoUrl("");
                        setLessonDuration("");
                        setLessonContent("");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Lesson
                    </Button>
                    {!isEditingSec && sectionId && (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Edit section"
                        onClick={() => {
                          setEditingSectionId(sectionId);
                          setEditSectionTitle(section.title);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    {sectionId && (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10"
                        aria-label="Delete section"
                        onClick={() => handleDeleteSection(sectionId)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-4">
                  {/* Lessons List */}
                  {section.lessons.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No lessons in this section yet.
                    </p>
                  ) : (
                    <div className="divide-y rounded-xl border border-border/70">
                      {section.lessons.map((lesson, lIdx) => {
                        const lId = getEntityId(lesson);
                        return (
                          <div
                            key={getItemKey(lesson, lIdx, "les")}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900">
                                {lIdx + 1}. {lesson.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {lesson.duration ? `${lesson.duration} min` : "Lesson"}
                                {lesson.videoUrl ? " • Video attached" : ""}
                              </p>
                            </div>
                            {lId && (
                              <div className="flex items-center gap-1">
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  aria-label="Edit lesson"
                                  onClick={() => {
                                    setActiveLessonSectionId(sectionId);
                                    setEditingLessonId(lId);
                                    setLessonTitle(lesson.title);
                                    setLessonVideoUrl(lesson.videoUrl ?? "");
                                    setLessonDuration(
                                      lesson.duration
                                        ? String(lesson.duration)
                                        : "",
                                    );
                                    setLessonContent(lesson.content ?? "");
                                  }}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  className="text-destructive hover:bg-destructive/10"
                                  aria-label="Delete lesson"
                                  onClick={() => handleDeleteLesson(lId)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add / Edit Lesson Form */}
                  {isAddingLessonHere && (
                    <form
                      onSubmit={(e) => handleSaveLesson(e, sectionId)}
                      className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4"
                    >
                      <p className="text-xs font-semibold text-indigo-700">
                        {editingLessonId ? "Edit Lesson" : "New Lesson"}
                      </p>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-xs">Lesson title</Label>
                          <Input
                            required
                            placeholder="e.g. Introduction & Setup"
                            value={lessonTitle}
                            onChange={(e) => setLessonTitle(e.target.value)}
                            className="bg-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Duration (mins)</Label>
                          <Input
                            type="number"
                            min="0"
                            placeholder="10"
                            value={lessonDuration}
                            onChange={(e) => setLessonDuration(e.target.value)}
                            className="bg-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">
                          Video URL (YouTube, Vimeo, or MP4 - optional)
                        </Label>
                        <Input
                          type="url"
                          placeholder="https://..."
                          value={lessonVideoUrl}
                          onChange={(e) => setLessonVideoUrl(e.target.value)}
                          className="bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Lesson notes / content</Label>
                        <textarea
                          rows={3}
                          placeholder="Lesson summary or reading material..."
                          value={lessonContent}
                          onChange={(e) => setLessonContent(e.target.value)}
                          className="w-full rounded-lg border border-input bg-white px-3 py-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={resetLessonForm}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={savingLesson}
                          className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          {savingLesson && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          {editingLessonId ? "Update Lesson" : "Save Lesson"}
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
