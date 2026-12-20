"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useTheme } from "./theme-context";
import { useToast } from "./toast";
import { AiAssistant } from "./ai-assistant";
import { Article } from "@/types/article";
import { slugify, getFormattedToday, calculateReadingTime } from "@/lib/utils";
import { TitleLengthBadge } from "./title-length-badge";
import { CoverImagePicker } from "./cover-image-picker";
import Link from "next/link";

interface WriteModalProps {
  onPublishArticle: (newArticle: Article) => void;
}

export function WriteModal({ onPublishArticle }: WriteModalProps) {
  const { isWriteModalOpen, closeWriteModal } = useTheme();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("AI & Tech");
  const [readTime, setReadTime] = useState("5 MIN READ");
  const [coverImage, setCoverImage] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [showCoverPicker, setShowCoverPicker] = useState(false);

  if (!isWriteModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim() || !body.trim()) {
      showToast("Please fill in required fields.");
      return;
    }

    const finalImage =
      coverImage.trim() ||
      "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200";

    const parsedTags = tags
      ? tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [category];

    const newArticle: Article = {
      id: Date.now(),
      slug: slugify(title) || `story-${Date.now()}`,
      title: title.trim(),
      category: category as any,
      readTime: readTime.trim() || calculateReadingTime(body),
      author: "Onnesha Editorial",
      authorAvatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
      date: getFormattedToday(),
      coverImage: finalImage,
      excerpt: excerpt.trim(),
      body: `<div class="my-6 p-5 sm:p-6 rounded-2xl card-pastel-primary text-slate-800 dark:text-slate-100 text-lg sm:text-xl font-medium leading-relaxed">${excerpt.trim()}</div><div class="text-lg text-slate-800 dark:text-slate-200 mt-4 space-y-4">${body
        .split("\n\n")
        .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
        .join("")}</div>`,
      tags: parsedTags,
      likes: 0,
      claps: 0,
      bookmarked: false,
      comments: [],
    };

    onPublishArticle(newArticle);
    closeWriteModal();
    // Reset form
    setTitle("");
    setCoverImage("");
    setExcerpt("");
    setBody("");
    setTags("");
    showToast("Article published successfully!");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-pastel-support rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl my-8 text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-lime-400 shadow-sm"></span>
            <h2 className="font-semibold text-xl text-slate-800 dark:text-slate-100">
              Publish Story (Admin Studio)
            </h2>
          </div>
          <button
            onClick={closeWriteModal}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 flex items-center justify-center transition"
            type="button"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Pro Banner: Link to full Dashboard */}
        <div className="p-3.5 rounded-2xl bg-lime-50 dark:bg-lime-950/40 border border-lime-300 dark:border-lime-800/70 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
            <span>Generate complete posts with ChatGPT, Claude, Gemini, Grok, Kimi, & DeepSeek</span>
          </div>
          <Link
            href="/dashboard"
            onClick={closeWriteModal}
            className="text-lime-800 dark:text-lime-400 hover:text-lime-950 dark:hover:text-lime-300 font-medium font-mono text-[11px] shrink-0 hover:underline"
          >
            Open Dashboard →
          </Link>
        </div>

        {/* AI Writing Assistant Toolbar */}
        <AiAssistant
          topic={title}
          category={category}
          draft={body}
          onApplyTitle={(t) => setTitle(t)}
          onApplySummary={(s) => setExcerpt(s)}
          onApplyContent={(c) => {
            setBody(c);
            setReadTime(calculateReadingTime(c));
          }}
          onApplyTags={(tagList) => setTags(tagList.join(", "))}
        />

        {/* Story Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 font-medium">ARTICLE TITLE *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design Systems with Electric Lime Palette"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
            <div className="mt-2">
              <TitleLengthBadge
                title={title}
                topicContext={category}
                onFitTitle={(fitted) => setTitle(fitted)}
                onToast={showToast}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 font-medium">CATEGORY *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
              >
                <option value="AI & Tech">AI &amp; Tech</option>
                <option value="Education">Education</option>
                <option value="Islam">Islam</option>
                <option value="Narsingdi">Narsingdi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 font-medium">
                ESTIMATED READ TIME *
              </label>
              <input
                type="text"
                required
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                placeholder="e.g. 5 MIN READ"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono text-slate-600 dark:text-slate-300">COVER IMAGE (UPLOAD OR URL)</label>
              <button
                type="button"
                onClick={() => setShowCoverPicker((prev) => !prev)}
                className="text-[11px] font-medium text-lime-800 dark:text-lime-400 hover:underline"
              >
                {showCoverPicker ? "Hide Uploader" : "Upload Local Image"}
              </button>
            </div>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://images.unsplash.com/... or upload image above"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
            {showCoverPicker && (
              <CoverImagePicker
                currentCover={coverImage}
                onApplyCover={(url) => {
                  setCoverImage(url);
                  setShowCoverPicker(false);
                  showToast("Cover image attached!");
                }}
                onCancel={() => setShowCoverPicker(false)}
                compact
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 font-medium">EXCERPT *</label>
            <input
              type="text"
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short preview teaser..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 font-medium">STORY CONTENT *</label>
            <textarea
              rows={5}
              required
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setReadTime(calculateReadingTime(e.target.value));
              }}
              placeholder="Write your full story here or use the AI Assistant above..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1">
              TAGS (Comma separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="AI & Tech, Education, Islam, Narsingdi"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-5 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700/80">
            <button
              type="button"
              onClick={closeWriteModal}
              className="px-5 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="lime-cta-btn px-6 py-2 rounded-full text-xs font-normal shadow-sm"
            >
              Publish Live
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
