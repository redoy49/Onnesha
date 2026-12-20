"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Article, CategoryFilter, LayoutMode } from "@/types/article";
import { Header } from "@/components/header";
import { HeroBanner } from "@/components/hero-banner";
import { FilterSidebar } from "@/components/filter-sidebar";
import { CategoryPills } from "@/components/category-pills";
import { ArticleCard } from "@/components/article-card";
import { WriteModal } from "@/components/write-modal";
import { useToast } from "@/components/toast";
import { useAuth } from "@/components/auth-context";
import { ArrowDown, FolderOpen } from "lucide-react";

interface HomeFeedClientProps {
  initialArticles: Article[];
}

const PHONETIC_ALIASES: Record<string, string[]> = {
  narsingdi: ["নরসিংদী", "নরসিংদি", "narsingdi"],
  নরসিংদী: ["narsingdi", "নরসিংদী", "নরসিংদি"],
  islam: ["ইসলাম", "ইসলামিক", "islamic", "islam", "আমল", "কুরআন", "হাদিস"],
  ইসলাম: ["islam", "islamic", "ইসলাম", "ইসলামিক"],
  education: ["শিক্ষা", "পড়াশোনা", "পড়াশোনা", "স্কিল", "ক্যারিয়ার", "education", "study"],
  শিক্ষা: ["education", "study", "শিক্ষা", "ক্যারিয়ার"],
  ai: ["এআই", "কৃত্রিম বুদ্ধিমত্তা", "ai", "artificial intelligence"],
  tech: ["প্রযুক্তি", "টেক", "সফটওয়্যার", "tech", "technology"],
  nextjs: ["নেক্সট", "next.js", "nextjs"],
};

function expandSearchTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = new Set<string>([q]);
  for (const [key, aliases] of Object.entries(PHONETIC_ALIASES)) {
    if (q.includes(key) || aliases.some((a) => a.toLowerCase() === q)) {
      aliases.forEach((a) => terms.add(a.toLowerCase()));
      terms.add(key);
    }
  }
  return Array.from(terms);
}

export function HomeFeedClient({ initialArticles }: HomeFeedClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { isAdmin } = useAuth();

  // Populated immediately from Server Component HTML (0s initial wait)
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [currentCategory, setCurrentCategory] = useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedQuickTags, setSelectedQuickTags] = useState<string[]>([]);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("list");

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  // Sync category & search from ?category= / ?search= query params when arriving from sub-pages or tag links
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get("category");
      if (catParam && ["All", "AI & Tech", "Education", "Islam", "Narsingdi", "Saved"].includes(catParam)) {
        setCurrentCategory(catParam as CategoryFilter);
      }
      const searchParam = params.get("search");
      if (searchParam) {
        setSearchQuery(searchParam);
      }
    }
  }, []);

  // Background refresh only when returning focus to tab (never blocks initial render)
  useEffect(() => {
    const refreshOnFocus = async () => {
      try {
        const res = await fetch("/api/articles?summary=1");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.articles) && data.articles.length > 0) {
            setArticles(data.articles);
          }
        }
      } catch {
        // Keep current server-rendered articles on transient network failure
      }
    };

    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, []);

  const saveArticles = (newArticles: Article[]) => {
    setArticles(newArticles);
    try {
      localStorage.setItem("onnesha-articles", JSON.stringify(newArticles));
    } catch {}
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((post) => {
      if (post.status === "draft" && !isAdmin) return false;
      if (currentCategory === "Saved" && !post.bookmarked) return false;

      if (
        currentCategory !== "All" &&
        currentCategory !== "Saved"
      ) {
        if (currentCategory === "AI & Tech") {
          const isTech = ["AI & Tech", "Coding & Tech", "AI & Prompts", "Web Development"].includes(post.category);
          if (!isTech) return false;
        } else if (post.category !== currentCategory) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const terms = expandSearchTerms(searchQuery);
        const haystack = [
          post.title,
          post.excerpt,
          post.author,
          post.category,
          ...(post.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        const matches = terms.some((term) => haystack.includes(term));
        if (!matches) return false;
      }

      if (selectedQuickTags.length > 0 && currentCategory === "All") {
        const hasTag = post.tags.some((tag) => selectedQuickTags.includes(tag));
        if (!hasTag) return false;
      }

      return true;
    });
  }, [articles, currentCategory, searchQuery, selectedQuickTags, isAdmin]);

  const bookmarkCount = useMemo(() => {
    return articles.filter((a) => a.bookmarked).length;
  }, [articles]);

  const featuredArticle = useMemo(() => {
    return (
      articles.find((a) => a.featured && a.status !== "draft") ||
      articles.find((a) => a.status !== "draft") ||
      null
    );
  }, [articles]);

  const handleToggleBookmark = (id: number | string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = articles.map((a) => {
      if (a.id === id) {
        const nextState = !a.bookmarked;
        showToast(nextState ? "Saved to bookmarks" : "Removed from bookmarks");
        return { ...a, bookmarked: nextState };
      }
      return a;
    });
    saveArticles(updated);
  };

  const handleToggleTag = (tag: string) => {
    if (selectedQuickTags.includes(tag)) {
      setSelectedQuickTags(selectedQuickTags.filter((t) => t !== tag));
    } else {
      setSelectedQuickTags([...selectedQuickTags, tag]);
    }
  };

  const handlePublishArticle = async (newPost: Article) => {
    const previous = articles;
    const updated = [newPost, ...articles];
    saveArticles(updated);
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(newPost),
      });
      if (!res.ok) {
        saveArticles(previous);
        const errData = await res.json().catch(() => null);
        showToast(errData?.error || "Failed to publish article.");
        return;
      }
      router.refresh();
    } catch {
      saveArticles(previous);
      showToast("Network error while publishing article.");
    }
  };

  const handleReadArticle = (art: Article) => {
    router.push(`/blog/${encodeURIComponent(art.slug)}`);
  };

  const handleResetFilters = () => {
    setCurrentCategory("All");
    setSearchQuery("");
    setSelectedQuickTags([]);
    showToast("Reset all filters");
  };

  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        bookmarkCount={bookmarkCount}
        onBookmarkClick={() => setCurrentCategory("Saved")}
        onCategorySelect={(cat) => setCurrentCategory(cat as CategoryFilter)}
      />

      {featuredArticle && (
        <HeroBanner
          featuredArticle={featuredArticle}
          onReadArticle={handleReadArticle}
        />
      )}

      <main
        id="feedSection"
        suppressHydrationWarning
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <FilterSidebar
            selectedTags={selectedQuickTags}
            onToggleTag={handleToggleTag}
          />

          <div className="lg:col-span-9 space-y-6">
            <CategoryPills
              currentCategory={currentCategory}
              onSelectCategory={setCurrentCategory}
              layoutMode={layoutMode}
              onToggleLayout={setLayoutMode}
            />

            {filteredArticles.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-lime-100 dark:bg-lime-500/15 text-lime-800 dark:text-lime-400 border border-lime-300 dark:border-lime-500/40 flex items-center justify-center mx-auto text-2xl shadow-sm">
                  <FolderOpen className="w-7 h-7" strokeWidth={1.8} />
                </div>
                <h3 className="font-semibold text-xl text-slate-800 dark:text-slate-100">
                  No matching articles found
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs max-w-md mx-auto">
                  Try clearing search keywords or switching category filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-lime-400 hover:bg-lime-500 text-slate-800 text-xs font-medium uppercase tracking-wider shadow-sm transition"
                  type="button"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  layoutMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 gap-6 space-y-0"
                    : "space-y-4"
                }
              >
                {filteredArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    layoutMode={layoutMode}
                    onReadArticle={handleReadArticle}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}

            <div className="pt-8 text-center">
              <button
                onClick={() => showToast("Loaded latest dispatches!")}
                className="px-8 py-3 rounded-full lime-cta-btn text-xs font-normal shadow-sm hover:scale-105 transition-all inline-flex items-center gap-2"
                type="button"
              >
                <span>See more articles</span>
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </main>

      {isAdmin && <WriteModal onPublishArticle={handlePublishArticle} />}
    </>
  );
}
