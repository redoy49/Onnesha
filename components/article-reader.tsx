"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  ListOrdered,
  Loader2,
  Share2,
  ShieldCheck,
  SquarePen,
  X,
  Zap,
} from "lucide-react";
import {
  FaHandsClapping,
  FaXTwitter,
  FaLinkedinIn,
  FaWhatsapp,
  FaFacebookF,
} from "react-icons/fa6";
import { Article } from "@/types/article";
import { useToast } from "./toast";
import { useAuth } from "./auth-context";
import { generateSocialDistribution } from "@/lib/ai/social-curator";
import { GoogleAdBanner } from "./google-ad-banner";
import { ClickUpBlockEditor } from "./clickup-block-editor";
import { CoverImagePicker } from "./cover-image-picker";
import { ArticleComments } from "./article-comments";
import { TitleLengthBadge } from "./title-length-badge";
import { sanitizeEditorialHtml } from "@/lib/sanitize";
import { calculateReadingTime } from "@/lib/utils";
import { CATEGORY_LIST } from "@/lib/categories";

interface ArticleReaderProps {
  article: Article;
  relatedArticles?: Article[];
  isModal?: boolean;
  onClose?: () => void;
  onToggleBookmark?: (id: number | string) => void;
  onUpdateArticle?: (updated: Article) => void;
}

export function ArticleReader({
  article,
  relatedArticles = [],
  isModal = false,
  onClose,
  onToggleBookmark,
  onUpdateArticle,
}: ArticleReaderProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { isAdmin } = useAuth();
  const [liveArticle, setLiveArticle] = useState<Article>(article);
  const [readingProgress, setReadingProgress] = useState(0);
  const [likes, setLikes] = useState(article.likes);
  const [claps, setClaps] = useState(article.claps || 0);
  const [isBookmarked, setIsBookmarked] = useState(article.bookmarked);
  const [copied, setCopied] = useState(false);

  // ClickUp-style Inline Editing States (Admin Only)
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [editTitle, setEditTitle] = useState(article.title);
  const [editCoverImage, setEditCoverImage] = useState(article.coverImage);
  const [editCoverCustomized, setEditCoverCustomized] = useState(Boolean(article.coverCustomized));
  const [editBody, setEditBody] = useState(article.body);
  const [editCategory, setEditCategory] = useState(article.category);
  const [showInlineCoverPicker, setShowInlineCoverPicker] = useState(false);
  const [isSavingInline, setIsSavingInline] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLiveArticle(article);
    setEditTitle(article.title);
    setEditCoverImage(article.coverImage);
    setEditCoverCustomized(Boolean(article.coverCustomized));
    setEditBody(article.body);
    setEditCategory(article.category);
  }, [article]);

  // Allow opening directly in inline edit mode via /blog/[slug]?edit=1 when logged in as Admin
  useEffect(() => {
    if (isAdmin && typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("edit") === "1") {
        setIsEditingInline(true);
      }
    }
  }, [isAdmin]);

  const isInlineDirty =
    editTitle !== liveArticle.title ||
    editCoverImage !== liveArticle.coverImage ||
    editCoverCustomized !== Boolean(liveArticle.coverCustomized) ||
    editBody !== liveArticle.body ||
    editCategory !== liveArticle.category;

  // Warn before closing or refreshing tab while inline edits are unsaved
  useEffect(() => {
    if (!isEditingInline || !isInlineDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isEditingInline, isInlineDirty]);

  const handleSaveInlineEdits = async () => {
    if (!editTitle.trim()) {
      showToast("Title cannot be empty.");
      return;
    }

    setIsSavingInline(true);
    try {
      const sanitizedBody = sanitizeEditorialHtml(editBody);
      const newReadTime = calculateReadingTime(sanitizedBody);
      const patch: Partial<Article> = {
        title: editTitle.trim(),
        coverImage: editCoverImage.trim() || liveArticle.coverImage,
        coverCustomized: editCoverCustomized,
        body: sanitizedBody,
        category: editCategory,
        readTime: newReadTime,
      };

      const res = await fetch("/api/articles", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          idOrSlug: liveArticle.slug || liveArticle.id,
          patch,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save inline edits");
      }

      const data = await res.json();
      const savedArticle: Article = data.article || { ...liveArticle, ...patch };
      setLiveArticle(savedArticle);
      setIsEditingInline(false);
      setShowInlineCoverPicker(false);

      if (onUpdateArticle) {
        onUpdateArticle(savedArticle);
      }

      try {
        const cached = localStorage.getItem("onnesha-articles");
        if (cached) {
          const list: Article[] = JSON.parse(cached);
          const updatedList = list.map((a) =>
            a.slug === savedArticle.slug || String(a.id) === String(savedArticle.id) ? savedArticle : a
          );
          localStorage.setItem("onnesha-articles", JSON.stringify(updatedList));
        }
      } catch {}

      showToast("Inline edits & cover image saved!");
      router.refresh();
    } catch (err: any) {
      showToast(`Error saving changes: ${err?.message || String(err)}`);
    } finally {
      setIsSavingInline(false);
    }
  };

  const handleCancelInlineEdits = () => {
    if (isInlineDirty && !window.confirm("Discard unsaved inline edits?")) {
      return;
    }
    setEditTitle(liveArticle.title);
    setEditCoverImage(liveArticle.coverImage);
    setEditCoverCustomized(Boolean(liveArticle.coverCustomized));
    setEditBody(liveArticle.body);
    setEditCategory(liveArticle.category);
    setShowInlineCoverPicker(false);
    setIsEditingInline(false);
  };

  const handleCopySocialPost = async () => {
    try {
      const socialPkg = liveArticle.socialSnippets?.linkedin
        ? liveArticle.socialSnippets.linkedin
        : generateSocialDistribution(
            liveArticle.title,
            liveArticle.slug,
            liveArticle.excerpt,
            liveArticle.tags || ["Tech"],
            liveArticle.sources?.length || 16,
            liveArticle.rigorScore || 98
          ).linkedinPost;

      await navigator.clipboard.writeText(socialPkg);
      showToast("১-ক্লিক লিঙ্কডইন পোস্ট টেক্সট কপি হয়েছে!");
    } catch {
      showToast("সোশ্যাল পোস্ট কপি করা যায়নি।");
    }
  };

  // Sanitize, inject heading anchors for Table of Contents, and ensure responsive containers
  const { cleanBody, tocItems } = React.useMemo(() => {
    if (!liveArticle.body) {
      return { cleanBody: "", tocItems: [] as { id: string; text: string; level: 2 | 3 }[] };
    }
    let body = sanitizeEditorialHtml(liveArticle.body)
      .replace(
        /<(?:h[1-6]|section|div)[^>]*>[\s\S]*?(?:তথ্যসূত্র|External Citations|Verified Multi-Page Citations|Verified External Citations|যাচাইকৃত রেফারেন্স|সাইটেশন)[\s\S]*$/i,
        ""
      )
      .replace(/<pre[^>]*class="[^"]*mermaid[^"]*"[^>]*>[\s\S]*?<\/pre>/gi, "")
      .replace(/<div[^>]*class="[^"]*mermaid[^"]*"[^>]*>[\s\S]*?<\/div>/gi, "")
      .replace(/flowchart\s+(?:TD|LR|TB|BT)[\s\S]*?(?=(?:<h[1-6]|\n\n|$))/gi, "")
      .trim();

    // Convert any legacy dark summary cards & left-strip callout cards into clean pastel gradient cards
    body = body
      .replace(/bg-slate-900\/60/g, "card-pastel-primary")
      .replace(/bg-lime-50(?:\/\d+)?\s+border-l-4\s+border-lime-500(?:\s+shadow-sm)?/g, "card-pastel-primary")
      .replace(/border-l-4\s+border-lime-500/g, "")
      .replace(/border-lime-400\/30/g, "")
      .replace(/text-slate-200(?!\s*dark:)/g, "text-slate-800 dark:text-slate-200")
      .replace(/text-slate-900(?!\s*dark:)/g, "text-slate-800 dark:text-slate-100")
      .replace(/text-slate-800(?!\s*dark:)/g, "text-slate-800 dark:text-slate-200")
      .replace(/text-slate-700(?!\s*dark:)/g, "text-slate-700 dark:text-slate-300")
      .replace(/text-slate-600(?!\s*dark:)/g, "text-slate-600 dark:text-slate-400")
      .replace(/text-lime-900(?!\s*dark:)/g, "text-lime-900 dark:text-lime-300")
      .replace(/text-lime-800(?!\s*dark:)/g, "text-lime-800 dark:text-lime-300")
      .replace(/text-lime-400(?!\s*dark:)/g, "text-lime-900 dark:text-lime-300")
      .replace(/bg-lime-50(?:\/\d+)?(?!\s*dark:)/g, "bg-lime-50 dark:bg-lime-950/40")
      .replace(/bg-slate-50(?:\/\d+)?(?!\s*dark:)/g, "bg-slate-50 dark:bg-slate-900");

    // Extract H2/H3 headings for Table of Contents and attach anchor IDs
    const extractedToc: { id: string; text: string; level: 2 | 3 }[] = [];
    let headingIdx = 0;
    body = body.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (_full, tag: string, attrs: string, inner: string) => {
      const plainText = inner.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      if (!plainText) return `<${tag}${attrs}>${inner}</${tag}>`;
      const idMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      const id = idMatch ? idMatch[1] : `sec-${headingIdx}`;
      headingIdx += 1;
      extractedToc.push({ id, text: plainText, level: tag.toLowerCase() === "h2" ? 2 : 3 });
      if (idMatch) {
        return `<${tag}${attrs}>${inner}</${tag}>`;
      }
      return `<${tag} id="${id}"${attrs}>${inner}</${tag}>`;
    });

    // Strip any pre-existing overflow-x-auto table wrapper to prevent double-bordered boxes
    body = body.replace(
      /<div[^>]*class="[^"]*(?:overflow-x-auto|table-wrapper)[^"]*"[^>]*>\s*(<table[\s\S]*?<\/table>)\s*<\/div>/gi,
      "$1"
    );

    // Responsive table auto-containment (prevents mobile page-width blowout)
    body = body.replace(/(<table[\s\S]*?<\/table>)/gi, (match) => {
      return `<div class="overflow-x-auto my-6 border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-sm bg-white dark:bg-slate-900">${match}</div>`;
    });

    return { cleanBody: body, tocItems: extractedToc };
  }, [liveArticle.body]);

  const getHostname = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  };

  const handleBack = () => {
    if (onClose) {
      onClose();
    } else {
      router.push("/");
    }
  };

  const handleBookmarkClick = () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (onToggleBookmark) {
      onToggleBookmark(article.id);
    } else {
      // Local fallback for standalone pages
      showToast(next ? "Saved to bookmarks" : "Removed from bookmarks");
      try {
        const saved = localStorage.getItem("onnesha-articles");
        if (saved) {
          const list: Article[] = JSON.parse(saved);
          const updated = list.map((a) =>
            a.id === article.id ? { ...a, bookmarked: next } : a
          );
          localStorage.setItem("onnesha-articles", JSON.stringify(updated));
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Reading progress tracker (modal vs standalone window scroll)
  useEffect(() => {
    if (isModal) {
      const handleScroll = () => {
        if (!containerRef.current) return;
        const el = containerRef.current;
        const total = el.scrollHeight - el.clientHeight;
        if (total <= 0) {
          setReadingProgress(0);
        } else {
          const progress = (el.scrollTop / total) * 100;
          setReadingProgress(Math.min(100, Math.max(0, progress)));
        }
      };

      const el = containerRef.current;
      if (el) {
        el.addEventListener("scroll", handleScroll);
        return () => el.removeEventListener("scroll", handleScroll);
      }
    } else {
      const handleWindowScroll = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) {
          setReadingProgress(0);
        } else {
          const progress = (window.scrollY / docHeight) * 100;
          setReadingProgress(Math.min(100, Math.max(0, progress)));
        }
      };

      window.addEventListener("scroll", handleWindowScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleWindowScroll);
    }
  }, [isModal]);

  const handleClap = () => {
    const updatedClaps = claps + 1;
    setClaps(updatedClaps);
    if (onUpdateArticle) {
      onUpdateArticle({ ...article, claps: updatedClaps });
    }
    showToast("Applauded story!");
  };

  const handleLike = () => {
    const updatedLikes = likes + 1;
    setLikes(updatedLikes);
    if (onUpdateArticle) {
      onUpdateArticle({ ...article, likes: updatedLikes });
    }
    showToast("Liked story!");
  };

  const getArticleUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/blog/${article.slug}`;
    }
    return `/blog/${article.slug}`;
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(getArticleUrl());
      setCopied(true);
      showToast("Article link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareOnTwitter = () => {
    const url = encodeURIComponent(getArticleUrl());
    const text = encodeURIComponent(`Reading "${article.title}" on Onnesha:`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(getArticleUrl());
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank", "noopener,noreferrer");
  };

  const shareOnWhatsApp = () => {
    const url = getArticleUrl();
    const text = encodeURIComponent(`${liveArticle.title} — ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const shareOnFacebook = () => {
    const url = encodeURIComponent(getArticleUrl());
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
  };

  // Companion Sticky Bar (Floating action bar for reader: sticky on mobile for effortless back navigation, static on desktop)
  const stickyBar = (
    <div className="sticky top-2.5 z-40 lg:static rounded-full px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 shadow-sm border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl w-full">
      {/* Back Button */}
      <button
        onClick={handleBack}
        className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-lime-700 dark:hover:text-lime-400 transition-colors shrink-0 whitespace-nowrap"
        type="button"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" strokeWidth={2} />
        <span className="sm:hidden">Back</span>
        <span className="hidden sm:inline">Back to stories</span>
      </button>

      {/* Action Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {/* Bookmark Button */}
        <button
          onClick={handleBookmarkClick}
          className={`p-1.5 sm:p-2 rounded-full border transition shadow-sm ${
            isBookmarked
              ? "bg-lime-100 dark:bg-lime-900/40 border-lime-300 dark:border-lime-700 text-lime-800 dark:text-lime-300"
              : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100"
          }`}
          title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
          type="button"
        >
          {isBookmarked ? (
            <Bookmark className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 fill-lime-700 dark:fill-lime-400" strokeWidth={2} />
          ) : (
            <Bookmark className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" strokeWidth={1.75} />
          )}
        </button>

        {/* Share Link */}
        <button
          onClick={handleCopyLink}
          className="p-1.5 sm:p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 text-xs transition shadow-sm"
          title="Share Link"
          type="button"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2.2} /> : <Share2 className="w-3.5 h-3.5" strokeWidth={1.8} />}
        </button>

        {/* Admin Inline Edit Controls (ClickUp-style live editor toggle) */}
        {isAdmin && !isModal && (
          <div className="flex items-center gap-1.5 shrink-0">
            {isEditingInline ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-900/40 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700 text-[11px] font-medium whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-lime-600 animate-pulse" />
                  <span>Editing Inline</span>
                </span>
                <button
                  type="button"
                  disabled={isSavingInline}
                  onClick={handleSaveInlineEdits}
                  className="px-2.5 sm:px-3.5 py-1.5 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
                >
                  {isSavingInline ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                      <span className="hidden sm:inline">Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                      <span className="sm:hidden">Save</span>
                      <span className="hidden sm:inline">Save Changes</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCancelInlineEdits}
                  className="px-2.5 sm:px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingInline(true)}
                className="p-2 sm:px-3.5 sm:py-1.5 rounded-full bg-lime-50 dark:bg-lime-950/50 hover:bg-lime-100 dark:hover:bg-lime-900/60 border border-lime-300 dark:border-lime-700/70 text-lime-900 dark:text-lime-300 text-xs font-medium flex items-center gap-1.5 shadow-sm transition whitespace-nowrap shrink-0"
                title="Edit post, cover image, and blocks inline"
                aria-label="Edit Inline"
              >
                <SquarePen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                <span className="hidden sm:inline">Edit Inline</span>
              </button>
            )}
          </div>
        )}

        {/* Close Button - Only in Modal Mode */}
        {isModal && (
          <button
            onClick={handleBack}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-lime-400 hover:bg-lime-500 text-slate-800 flex items-center justify-center font-medium transition shadow-sm ml-0.5 sm:ml-1"
            title="Close Reader"
            type="button"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );

  // Full-Width Article Header & Hero Visual (Matching Home Page HeroBanner)
  const categorySlug = CATEGORY_LIST.find(
    (c) =>
      c.name.toLowerCase() === liveArticle.category.toLowerCase() ||
      c.matchCategories.some((m) => m.toLowerCase() === liveArticle.category.toLowerCase())
  )?.slug;
  const categoryHref = categorySlug
    ? `/category/${categorySlug}`
    : `/?category=${encodeURIComponent(liveArticle.category)}`;

  const headerAndCover = (
    <div className="space-y-4 sm:space-y-5 w-full text-left">
      {/* Unified Meta Row: Breadcrumb + Category on Left, Read Time on Right */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 min-w-0"
        >
          <Link href="/" className="hover:text-lime-700 dark:hover:text-lime-400 transition shrink-0">
            Home
          </Link>
          <span className="text-slate-300 dark:text-slate-600 shrink-0">/</span>
          {isEditingInline ? (
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              className="px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-900/40 text-lime-900 dark:text-lime-300 border border-lime-400 dark:border-lime-700 text-xs font-mono font-medium uppercase tracking-wider focus:outline-none"
            >
              <option value="AI & Tech">AI &amp; Tech</option>
              <option value="Education">Education</option>
              <option value="Islam">Islam</option>
              <option value="Narsingdi">Narsingdi</option>
              {!["AI & Tech", "Education", "Islam", "Narsingdi"].includes(editCategory) && (
                <option value={editCategory}>{editCategory}</option>
              )}
            </select>
          ) : (
            <Link
              href={categoryHref}
              className="px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-900/40 hover:bg-lime-200 dark:hover:bg-lime-900/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/70 text-[11px] font-mono font-medium uppercase tracking-wider shadow-sm transition whitespace-nowrap"
            >
              {liveArticle.category}
            </Link>
          )}
        </nav>

        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          {liveArticle.readTime}
        </span>
      </div>

      {/* Headline (Inline Editable when Admin is in Edit Mode) */}
      {isEditingInline ? (
        <div className="card-pastel-primary rounded-2xl p-4 sm:p-5 space-y-3">
          <textarea
            rows={2}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Write a compelling 50–60 char headline..."
            className="w-full bg-transparent font-medium font-serif text-2xl sm:text-3xl lg:text-4xl leading-[1.15] text-slate-800 dark:text-slate-100 tracking-tight focus:outline-none resize-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <TitleLengthBadge
              title={editTitle}
              topicContext={liveArticle.excerpt || liveArticle.title}
              onFitTitle={(fitted) => setEditTitle(fitted)}
              onToast={showToast}
            />
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
              Inline Headline Editor
            </span>
          </div>
        </div>
      ) : (
        <h1 className="hero-title font-semibold font-serif text-2xl sm:text-3xl lg:text-5xl leading-[1.1] text-slate-800 dark:text-slate-100 tracking-tight break-words">
          {liveArticle.title}
        </h1>
      )}

      {/* Author Info Row & Share Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Image
            src={article.authorAvatar}
            width={48}
            height={48}
            unoptimized={article.authorAvatar?.startsWith("data:")}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-lime-400 shrink-0"
            alt={article.author}
          />
          <div className="flex flex-col justify-center text-left">
            <div className="font-medium text-slate-800 dark:text-slate-100 text-sm leading-snug">
              {article.author}
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 leading-snug">
              Published {article.date}
            </div>
          </div>
        </div>

        {/* Share Row */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="text-slate-500 dark:text-slate-400 text-[11px] font-mono font-medium tracking-wider mr-1">
            SHARE:
          </span>
          <button
            onClick={shareOnWhatsApp}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-800 hover:bg-emerald-500 dark:hover:bg-emerald-500 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-white transition shadow-sm"
            title="Share on WhatsApp"
            type="button"
          >
            <FaWhatsapp className="text-xs sm:text-sm" />
          </button>
          <button
            onClick={shareOnFacebook}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-800 hover:bg-blue-600 dark:hover:bg-blue-600 border border-slate-200 dark:border-slate-700 hover:border-blue-600 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-white transition shadow-sm"
            title="Share on Facebook"
            type="button"
          >
            <FaFacebookF className="text-xs sm:text-sm" />
          </button>
          <button
            onClick={shareOnTwitter}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-400 dark:hover:bg-lime-400 border border-slate-200 dark:border-slate-700 hover:border-lime-400 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-900 transition shadow-sm"
            title="Share on X"
            type="button"
          >
            <FaXTwitter className="text-xs sm:text-sm" />
          </button>
          <button
            onClick={shareOnLinkedIn}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-400 dark:hover:bg-lime-400 border border-slate-200 dark:border-slate-700 hover:border-lime-400 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-900 transition shadow-sm"
            title="Share on LinkedIn"
            type="button"
          >
            <FaLinkedinIn className="text-xs sm:text-sm" />
          </button>
          <button
            onClick={handleCopyLink}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-400 dark:hover:bg-lime-400 border border-slate-200 dark:border-slate-700 hover:border-lime-400 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-900 transition shadow-sm"
            title="Copy Link"
            type="button"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2.2} /> : <Share2 className="w-3.5 h-3.5" strokeWidth={1.8} />}
          </button>
          {isAdmin && (
            <button
              onClick={handleCopySocialPost}
              className="px-3 py-1.5 rounded-full bg-lime-100 dark:bg-lime-900/40 hover:bg-lime-300 dark:hover:bg-lime-800/60 border border-lime-300 dark:border-lime-700/70 text-lime-950 dark:text-lime-200 text-xs font-medium flex items-center gap-1.5 transition shadow-sm ml-1 whitespace-nowrap"
              title="Copy ready-to-post LinkedIn & X social summary (Admin only)"
              type="button"
            >
              <Zap className="w-3.5 h-3.5 text-lime-800 dark:text-lime-300 shrink-0" strokeWidth={2} />
              <span>Copy Post</span>
            </button>
          )}
        </div>
      </div>

      {/* Wide Curved Hero Visual Banner (Exact Match to Home Page HeroBanner) */}
      <div className="space-y-4">
        <div className="relative rounded-3xl sm:rounded-[2.5rem] overflow-hidden group border border-slate-200/90 dark:border-slate-800 shadow-md block">
          <div className="aspect-video md:aspect-[31/16] w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
            <Image
              src={isEditingInline ? editCoverImage : liveArticle.coverImage}
              alt={isEditingInline ? editTitle : liveArticle.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1200px"
              unoptimized={(isEditingInline ? editCoverImage : liveArticle.coverImage)?.startsWith("data:")}
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Admin Inline Cover Change Trigger */}
            {isAdmin && !isModal && (
              <button
                type="button"
                onClick={() => {
                  if (!isEditingInline) setIsEditingInline(true);
                  setShowInlineCoverPicker((prev) => !prev);
                }}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 px-4 py-2 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white border border-lime-400/75 text-xs font-medium flex items-center gap-2 shadow-lg transition"
              >
                <ImageIcon className="w-3.5 h-3.5 text-lime-400" strokeWidth={2} />
                <span>
                  {showInlineCoverPicker
                    ? "Close Cover Picker"
                    : "Change Cover Image (Upload / URL)"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Single-line Tags Below Cover Image */}
        {liveArticle.tags?.length > 0 && (
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {liveArticle.tags.slice(0, 5).map((tag, i) => (
              <Link
                key={i}
                href={`/?search=${encodeURIComponent(tag)}`}
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-300 hover:text-lime-800 dark:hover:text-lime-300 text-xs font-normal font-mono whitespace-nowrap shrink-0 transition"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Inline Cover Image Upload / URL Picker Drawer */}
        {isAdmin && showInlineCoverPicker && (
          <CoverImagePicker
            currentCover={editCoverImage}
            isCustom={editCoverCustomized}
            onApplyCover={(newUrl, isCustom = true) => {
              setEditCoverImage(newUrl);
              setEditCoverCustomized(isCustom);
              setShowInlineCoverPicker(false);
              showToast("Cover selected! Click 'Save Changes' to publish update.");
            }}
            onCancel={() => setShowInlineCoverPicker(false)}
          />
        )}
      </div>
    </div>
  );

  // Reusable Article Body & Reading Content Column
  const readingColumn = (
    <article className="space-y-8 text-left w-full">
      {/* Sticky Companion Action Capsule */}
      {stickyBar}

      {/* Table of Contents (for long multi-section articles) */}
      {!isEditingInline && tocItems.length >= 2 && (
        <nav
          aria-label="Table of Contents"
          className="p-4 sm:p-5 rounded-2xl card-pastel-support space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-mono font-medium uppercase tracking-wider text-slate-700 dark:text-slate-200">
            <ListOrdered className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
            <span>সূচিপত্র (Table of Contents)</span>
          </div>
          <ul className="space-y-1.5 text-sm">
            {tocItems.map((item) => (
              <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                <a
                  href={`#${item.id}`}
                  className="text-slate-700 dark:text-slate-300 hover:text-lime-700 dark:hover:text-lime-400 transition hover:underline inline-block"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Article Body Content (ClickUp Inline Editor vs Clean Reader) */}
      {isEditingInline ? (
        <ClickUpBlockEditor
          value={editBody}
          title={editTitle}
          onChange={(html) => setEditBody(html)}
          onTitleUpdate={(newTitle) => setEditTitle(newTitle)}
          onToast={showToast}
        />
      ) : (
        <div
          ref={bodyRef}
          className="prose dark:prose-invert max-w-none font-serif text-slate-800 dark:text-slate-200 text-base leading-[1.85] font-normal space-y-6 pt-2 break-words"
          dangerouslySetInnerHTML={{ __html: cleanBody }}
        />
      )}

      {/* Unified Author, Reactions & SEO-Crawlable Citations Card */}
      <section className="rounded-2xl card-pastel-support overflow-hidden">
        {/* Top Row: Author + Reactions (Always single balanced row on mobile & desktop) */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <Link href="/about" className="flex items-center gap-3 group min-w-0">
            <Image
              src={article.authorAvatar}
              alt={article.author}
              width={48}
              height={48}
              unoptimized={article.authorAvatar?.startsWith("data:")}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-lime-400 shrink-0"
            />
            <div className="min-w-0">
              <div className="font-medium text-sm text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 transition truncate">
                {article.author}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                Editor &amp; Writer, Onnesha
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={handleClap}
              className="h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-lime-400 text-slate-700 dark:text-slate-200 font-medium text-xs flex items-center gap-1.5 transition whitespace-nowrap"
              type="button"
              aria-label={`Applaud (${claps})`}
              title="Applaud"
            >
              <FaHandsClapping className="text-lime-700 dark:text-lime-400 text-xs shrink-0" />
              <span className="sm:hidden">{claps}</span>
              <span className="hidden sm:inline">Applaud ({claps})</span>
            </button>

            <button
              onClick={handleLike}
              className="h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-800/70 text-slate-700 dark:text-slate-200 font-medium text-xs flex items-center gap-1.5 transition whitespace-nowrap"
              type="button"
              aria-label={`Like (${likes})`}
              title="Like"
            >
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" strokeWidth={2} />
              <span className="sm:hidden">{likes}</span>
              <span className="hidden sm:inline">Like ({likes})</span>
            </button>
          </div>
        </div>

        {/* Bottom Drawer: Verified Citations (native <details> keeps all links in HTML for SEO) */}
        {article.sources && article.sources.length > 0 && (
          <details className="group border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 px-4 py-3 sm:px-5 sm:py-3.5">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-3 select-none [&::-webkit-details-marker]:hidden">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2} />
                <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                  তথ্যসূত্র ও রেফারেন্স ({article.sources.length})
                </span>
                <span className="hidden sm:inline text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  Verified citations
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-lime-800 dark:text-lime-400 shrink-0">
                <span className="group-open:hidden">View</span>
                <span className="hidden group-open:inline">Hide</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-open:rotate-180" strokeWidth={2} />
              </span>
            </summary>

            <div className="mt-3.5 pt-3.5 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {article.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-lime-400 dark:hover:border-lime-500 transition flex items-start gap-2.5"
                >
                  <span className="shrink-0 w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 group-hover/link:bg-lime-200 dark:group-hover/link:bg-lime-400 text-slate-600 dark:text-slate-300 group-hover/link:text-slate-800 dark:group-hover/link:text-slate-900 text-[10px] font-mono font-medium flex items-center justify-center transition">
                    {(idx + 1).toString().padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-100 group-hover/link:text-lime-800 dark:group-hover/link:text-lime-300 line-clamp-1">
                      {source.title}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      <span className="truncate">{getHostname(source.url)}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0" strokeWidth={2} />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </details>
        )}
      </section>

      {/* Reader Comments & Discussion (Moved up right after the article) */}
      {!isModal && <ArticleComments slug={article.slug} />}

      {/* Related Stories (Full-width horizontal card when 1, 2-col grid when 2+) */}
      {relatedArticles.length > 0 && (
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg sm:text-xl text-slate-800 dark:text-slate-100 tracking-tight">
              Recommended Next Stories
            </h3>
            <Link
              href="/"
              className="text-xs font-medium text-lime-700 dark:text-lime-400 hover:text-lime-800 dark:hover:text-lime-300 flex items-center gap-1 hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" strokeWidth={2} />
            </Link>
          </div>

          <div
            className={
              relatedArticles.length === 1
                ? "grid grid-cols-1 gap-4"
                : "grid grid-cols-1 sm:grid-cols-2 gap-5"
            }
          >
            {relatedArticles.map((rel) =>
              relatedArticles.length === 1 ? (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="group card-pastel-support rounded-2xl p-4 sm:p-5 hover:border-lime-400 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center gap-5"
                >
                  <div className="w-full sm:w-56 aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative shrink-0">
                    <Image
                      src={rel.coverImage}
                      alt={rel.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 224px"
                      unoptimized={rel.coverImage?.startsWith("data:")}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase shadow-sm">
                      {rel.category}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {rel.date} • {rel.readTime}
                    </div>
                    <h4 className="font-semibold text-base sm:text-lg text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 transition line-clamp-2">
                      {rel.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {rel.excerpt}
                    </p>
                    <div className="pt-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{rel.author}</span>
                      <span className="text-lime-700 dark:text-lime-400 font-medium inline-flex items-center gap-1">
                        Read Story <ArrowRight className="w-3 h-3" strokeWidth={2} />
                      </span>
                    </div>
                  </div>
                </Link>
              ) : (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="group card-pastel-support rounded-2xl p-5 hover:border-lime-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                      <Image
                        src={rel.coverImage}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 400px"
                        unoptimized={rel.coverImage?.startsWith("data:")}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase shadow-sm">
                        {rel.category}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {rel.date} • {rel.readTime}
                    </div>

                    <h4 className="font-semibold text-base text-slate-800 dark:text-slate-100 group-hover:text-lime-800 dark:group-hover:text-lime-400 transition line-clamp-2">
                      {rel.title}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {rel.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{rel.author}</span>
                    <span className="text-lime-700 dark:text-lime-400 font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Read Story <ArrowRight className="w-3 h-3" strokeWidth={2} />
                    </span>
                  </div>
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </article>
  );

  if (isModal) {
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-start overflow-y-auto p-4 sm:p-6"
      >
        <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full p-6 sm:p-10 relative my-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-8 text-left">
          {headerAndCover}
          {readingColumn}
        </div>
      </div>
    );
  }

  // Native Full Page View (No modal pop-up) - 2-Column Grid Layout Matching Home Page
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 text-left">
      {/* Top Reading Progress Indicator Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 z-50">
        <div
          className="h-full bg-lime-500 shadow-sm transition-all duration-100 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Top Full-Width Article Header & Cover Image */}
      {headerAndCover}

      {/* Main 2-Column Content Layout: Left Column Google Ads, Right Column Article Reading */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 w-full pt-4">
        {/* Left Column: Google Ads Trial Demo (Sticky on Desktop, Natural Flow on Mobile) */}
        <div className="lg:col-span-3 lg:self-start lg:sticky lg:top-24">
          <GoogleAdBanner slotId="onnesha-blog-sidebar" />
        </div>

        {/* Right Column: Article Reading Experience */}
        <div className="lg:col-span-9 space-y-8 min-w-0">
          {readingColumn}
        </div>
      </div>
    </div>
  );
}
