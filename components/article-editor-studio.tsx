"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Check, Eye, Loader2, Upload } from "lucide-react";
import { Article } from "@/types/article";
import { CoverImagePicker } from "./cover-image-picker";
import { ClickUpBlockEditor } from "./clickup-block-editor";
import { TitleLengthBadge } from "./title-length-badge";
import { useToast } from "./toast";
import { calculateReadingTime } from "@/lib/utils";
import { sanitizeEditorialHtml } from "@/lib/sanitize";
import { compressImageFileToDataUrl } from "@/lib/image-utils";

const CANONICAL_CATEGORIES = ["AI & Tech", "Education", "Islam", "Narsingdi"];

interface ArticleEditorStudioProps {
  initialArticle: Article;
}

export function ArticleEditorStudio({ initialArticle }: ArticleEditorStudioProps) {
  const { showToast } = useToast();

  const [savedSnapshot, setSavedSnapshot] = useState<Article>(initialArticle);
  const [title, setTitle] = useState(initialArticle.title || "");
  const [category, setCategory] = useState(initialArticle.category || "AI & Tech");
  const [status, setStatus] = useState<"published" | "draft">(
    initialArticle.status === "draft" ? "draft" : "published"
  );
  const [coverImage, setCoverImage] = useState(initialArticle.coverImage || "");
  const [coverCustomized, setCoverCustomized] = useState(Boolean(initialArticle.coverCustomized));
  const [excerpt, setExcerpt] = useState(initialArticle.excerpt || "");
  const [tagsText, setTagsText] = useState(
    Array.isArray(initialArticle.tags) ? initialArticle.tags.join(", ") : ""
  );
  const [body, setBody] = useState(initialArticle.body || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isDraggingCover, setIsDraggingCover] = useState(false);

  const savedTagsText = Array.isArray(savedSnapshot.tags) ? savedSnapshot.tags.join(", ") : "";
  const isDirty =
    title !== (savedSnapshot.title || "") ||
    coverImage !== (savedSnapshot.coverImage || "") ||
    coverCustomized !== Boolean(savedSnapshot.coverCustomized) ||
    body !== (savedSnapshot.body || "") ||
    excerpt !== (savedSnapshot.excerpt || "") ||
    tagsText !== savedTagsText ||
    category !== (savedSnapshot.category || "AI & Tech") ||
    status !== (savedSnapshot.status === "draft" ? "draft" : "published");

  // Warn user before closing/refreshing tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleCoverDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingCover(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, sizeKb } = await compressImageFileToDataUrl(file);
      setCoverImage(dataUrl);
      setCoverCustomized(true);
      showToast(`Cover loaded (${sizeKb} KB WebP). Click Save changes to persist.`);
    } catch (err: any) {
      showToast(err?.message || "Could not process image file.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Article headline cannot be empty.");
      return;
    }

    setIsSaving(true);
    try {
      const sanitizedBody = sanitizeEditorialHtml(body);
      const parsedTags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const updatedArticle: Article = {
        ...savedSnapshot,
        title: title.trim(),
        category,
        status,
        coverImage: coverImage.trim() || savedSnapshot.coverImage,
        coverCustomized,
        excerpt: excerpt.trim(),
        metaDescription: (excerpt.trim() || savedSnapshot.metaDescription || "").slice(0, 155),
        body: sanitizedBody,
        readTime: calculateReadingTime(sanitizedBody),
        tags: parsedTags.length > 0 ? parsedTags : savedSnapshot.tags,
      };

      const res = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          idOrSlug: savedSnapshot.slug || savedSnapshot.id,
          patch: updatedArticle,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save article");
      }

      const data = await res.json();
      const persisted: Article = data.article || updatedArticle;
      setSavedSnapshot(persisted);
      setTitle(persisted.title || "");
      setCategory(persisted.category || "AI & Tech");
      setStatus(persisted.status === "draft" ? "draft" : "published");
      setCoverImage(persisted.coverImage || "");
      setCoverCustomized(Boolean(persisted.coverCustomized));
      setExcerpt(persisted.excerpt || "");
      setTagsText(Array.isArray(persisted.tags) ? persisted.tags.join(", ") : "");
      setBody(persisted.body || "");
      showToast("Changes saved.");
    } catch (err: any) {
      showToast(err?.message || "Could not save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const categoryOptions = CANONICAL_CATEGORIES.includes(category)
    ? CANONICAL_CATEGORIES
    : [...CANONICAL_CATEGORIES, category];

  return (
    <form onSubmit={handleSave} className="min-h-screen flex flex-col bg-surface-canvas dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      {/* Sticky Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              onClick={(e) => {
                if (isDirty && !window.confirm("Discard unsaved edits to this article?")) {
                  e.preventDefault();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-lime-700 dark:hover:text-lime-400 transition shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>Dashboard</span>
            </Link>

            <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 shrink-0 hidden sm:block" />

            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              /blog/{savedSnapshot.slug}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDirty ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-300 text-[11px] font-medium whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Unsaved
              </span>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-slate-400 dark:text-slate-500 text-[11px] font-mono whitespace-nowrap">
                <Check className="w-3 h-3" strokeWidth={2.2} />
                Saved
              </span>
            )}

            <Link
              href={`/blog/${savedSnapshot.slug}`}
              target="_blank"
              rel="noreferrer"
              className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-lime-400 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition whitespace-nowrap"
              title="Open published post in a new tab"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span className="hidden sm:inline">View post</span>
            </Link>

            <button
              type="submit"
              disabled={isSaving || !isDirty}
              className="h-9 px-4 sm:px-5 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm inline-flex items-center gap-1.5 transition whitespace-nowrap"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" strokeWidth={2} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                  <span>Save changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Column Editorial Canvas */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 w-full space-y-6 text-left flex-1">
        {/* Live WYSIWYG Cover Image Preview + Always-Visible 1-Click Upload Bar */}
        <section className="space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingCover(true);
            }}
            onDragLeave={() => setIsDraggingCover(false)}
            onDrop={handleCoverDrop}
            className={`relative aspect-video md:aspect-[31/16] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border transition ${
              isDraggingCover
                ? "border-2 border-dashed border-lime-500 ring-4 ring-lime-200/60 dark:ring-lime-900/40"
                : "border-slate-200 dark:border-slate-800 shadow-sm"
            }`}
          >
            {coverImage && (
              <Image
                src={coverImage}
                alt={title || savedSnapshot.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1200px"
                unoptimized={coverImage.startsWith("data:")}
                className="object-cover"
              />
            )}
            {isDraggingCover && (
              <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center">
                <div className="px-4 py-2 rounded-full bg-white text-slate-800 text-xs font-medium inline-flex items-center gap-2 shadow-lg">
                  <Upload className="w-4 h-4 text-lime-700" strokeWidth={2} />
                  <span>Drop image to replace cover</span>
                </div>
              </div>
            )}
          </div>

          <CoverImagePicker
            currentCover={coverImage}
            isCustom={coverCustomized}
            instant
            onApplyCover={(newUrl, customFlag = true) => {
              setCoverImage(newUrl);
              setCoverCustomized(customFlag);
            }}
          />
        </section>

        {/* Headline & Metadata Card */}
        <section className="card-pastel-primary rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="studio-headline"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Headline (target 50–60 characters)
            </label>
            <input
              id="studio-headline"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-lime-500 rounded-2xl px-4 py-3 font-serif font-medium text-xl sm:text-2xl text-slate-800 dark:text-slate-100 focus:outline-none"
            />
            <TitleLengthBadge
              title={title}
              topicContext={excerpt || savedSnapshot.title}
              onFitTitle={(fitted) => setTitle(fitted)}
              onToast={showToast}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="studio-category"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Category
              </label>
              <select
                id="studio-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="studio-status"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Status
              </label>
              <select
                id="studio-status"
                value={status}
                onChange={(e) => setStatus(e.target.value === "draft" ? "draft" : "published")}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
              >
                <option value="draft">Draft (staging)</option>
                <option value="published">Published live</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="studio-tags"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Tags (comma separated)
              </label>
              <input
                id="studio-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="studio-excerpt"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Excerpt / card summary
            </label>
            <textarea
              id="studio-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500 leading-relaxed"
            />
          </div>
        </section>

        {/* Full-Width ClickUp-Style Block Editor */}
        <section>
          <ClickUpBlockEditor
            value={body}
            title={title}
            onChange={(html) => setBody(html)}
            onTitleUpdate={(newTitle) => setTitle(newTitle)}
            onToast={showToast}
          />
        </section>
      </main>
    </form>
  );
}
