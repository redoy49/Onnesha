"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Article } from "@/types/article";
import { ArticleCard } from "./article-card";

export function CategoryArticlesGrid({
  articles,
  categoryTitle,
}: {
  articles: Article[];
  categoryTitle: string;
}) {
  const router = useRouter();

  if (articles.length === 0) {
    return (
      <div className="p-10 rounded-2xl card-pastel-support text-center space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          এই ক্যাটাগরিতে ({categoryTitle}) এখনও কোনো প্রকাশিত লেখা নেই।
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2 rounded-full lime-cta-btn text-xs font-semibold"
        >
          সব লেখা দেখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          layoutMode="grid"
          onReadArticle={(art) => router.push(`/blog/${encodeURIComponent(art.slug)}`)}
          onToggleBookmark={() => {}}
        />
      ))}
    </div>
  );
}
