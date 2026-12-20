"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Check, Image as ImageIcon, Loader2, SquarePen, X } from "lucide-react";
import { Article } from "@/types/article";
import { CoverImagePicker } from "./cover-image-picker";
import { ClickUpBlockEditor } from "./clickup-block-editor";
import { TitleLengthBadge } from "./title-length-badge";
import { calculateReadingTime } from "@/lib/utils";
import { sanitizeEditorialHtml } from "@/lib/sanitize";

interface ArticleEditorModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveArticle: (updated: Article) => Promise<void> | void;
  onToast?: (msg: string) => void;
}

export function ArticleEditorModal({
  article,
  isOpen,
  onClose,
  onSaveArticle,
  onToast,
}: ArticleEditorModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("AI & Tech");
  const [status, setStatus] = useState<"published" | "draft">("draft");
  const [coverImage, setCoverImage] = useState("");
  const [coverCustomized, setCoverCustomized] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [body, setBody] = useState("");
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (article && isOpen) {
      setTitle(article.title || "");
      setCategory(article.category || "AI & Tech");
      setStatus(article.status === "draft" ? "draft" : "published");
      setCoverImage(article.coverImage || "");
      setCoverCustomized(Boolean(article.coverCustomized));
      setExcerpt(article.excerpt || "");
      setTagsText(Array.isArray(article.tags) ? article.tags.join(", ") : "");
      setBody(article.body || "");
      setShowCoverPicker(false);
    }
  }, [article, isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  if (!article) return null;

  const isDirty =
    title !== (article.title || "") ||
    coverImage !== (article.coverImage || "") ||
    body !== (article.body || "") ||
    excerpt !== (article.excerpt || "") ||
    category !== (article.category || "AI & Tech") ||
    status !== (article.status === "draft" ? "draft" : "published");

  const handleRequestClose = () => {
    if (isDirty && !window.confirm("Discard unsaved edits to this article?")) {
      return;
    }
    onClose();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onToast?.("Article title cannot be empty.");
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
        ...article,
        title: title.trim(),
        category,
        status,
        coverImage: coverImage.trim() || article.coverImage,
        coverCustomized,
        excerpt: excerpt.trim(),
        metaDescription: (excerpt.trim() || article.metaDescription || "").slice(0, 155),
        body: sanitizedBody,
        readTime: calculateReadingTime(sanitizedBody),
        tags: parsedTags.length > 0 ? parsedTags : article.tags,
      };

      await onSaveArticle(updatedArticle);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="article-editor-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        handleRequestClose();
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        if (isOpen) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !isDirty) {
          onClose();
        }
      }}
      className="m-auto w-[96vw] max-w-5xl max-h-[92vh] rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-0 shadow-2xl overflow-hidden text-left"
    >
      <form onSubmit={handleSave} className="flex flex-col max-h-[92vh]">
        {/* Sticky Modal Header */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 sm:px-7 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-2xl bg-lime-100 dark:bg-lime-900/40 text-lime-800 dark:text-lime-300 flex items-center justify-center text-sm shrink-0">
              <SquarePen className="w-4 h-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h1
                id="article-editor-modal-title"
                className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 truncate"
              >
                ClickUp-Style Article &amp; Cover Studio
              </h1>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                /blog/{article.slug}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRequestClose}
              className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm flex items-center gap-1.5 transition"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleRequestClose}
              aria-label="Close editor"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Scrollable Editor Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Cover Image Banner + Picker Toggle */}
          <div className="space-y-3">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 aspect-[21/9] max-h-60 w-full group">
              {coverImage && (
                <Image
                  src={coverImage}
                  alt={title || article.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  unoptimized={coverImage.startsWith("data:")}
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setShowCoverPicker((prev) => !prev)}
                className="absolute top-3 right-3 px-4 py-2 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white border border-lime-400/70 text-xs font-medium flex items-center gap-2 shadow-lg transition"
              >
                <ImageIcon className="w-3.5 h-3.5 text-lime-400" strokeWidth={2} />
                <span>{showCoverPicker ? "Hide Cover Picker" : "Change Cover Image (Upload / URL)"}</span>
              </button>
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase">
                  {coverCustomized ? "Custom Cover Set ✓" : "Default Cover"}
                </span>
              </div>
            </div>

            {showCoverPicker && (
              <CoverImagePicker
                currentCover={coverImage}
                onApplyCover={(newUrl, isCustom = true) => {
                  setCoverImage(newUrl);
                  setCoverCustomized(isCustom);
                  setShowCoverPicker(false);
                  onToast?.("Cover image updated in editor. Click Save Changes to persist.");
                }}
                onCancel={() => setShowCoverPicker(false)}
                compact
              />
            )}
          </div>

          {/* Headline (50-60 Chars) + Metadata Row */}
          <div className="card-pastel-primary rounded-2xl p-5 space-y-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase">
                Headline (Target 50–60 Characters)
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-lime-500 rounded-2xl px-4 py-3 font-serif font-medium text-xl sm:text-2xl text-slate-800 dark:text-slate-100 focus:outline-none"
              />
              <TitleLengthBadge
                title={title}
                topicContext={excerpt || article.title}
                onFitTitle={(fitted) => setTitle(fitted)}
                onToast={onToast}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
                >
                  <option value="AI & Tech">AI &amp; Tech</option>
                  <option value="Education">Education</option>
                  <option value="Islam">Islam</option>
                  <option value="Narsingdi">Narsingdi</option>
                  <option value="Coding & Tech">Coding &amp; Tech</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value === "draft" ? "draft" : "published")}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
                >
                  <option value="draft">Draft (Staging)</option>
                  <option value="published">Published Live</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase mb-1">
                Excerpt / Card Teaser
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500 leading-relaxed"
              />
            </div>
          </div>

          {/* ClickUp-Style Block Editor */}
          <ClickUpBlockEditor
            value={body}
            title={title}
            onChange={(html) => setBody(html)}
            onTitleUpdate={(newTitle) => setTitle(newTitle)}
            onToast={onToast}
          />
        </div>
      </form>
    </dialog>
  );
}
