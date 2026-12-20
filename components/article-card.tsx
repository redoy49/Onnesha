"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Bookmark } from "lucide-react";
import { Article, LayoutMode } from "@/types/article";

interface ArticleCardProps {
  article: Article;
  layoutMode: LayoutMode;
  onReadArticle: (article: Article) => void;
  onToggleBookmark: (id: number | string, e: React.MouseEvent) => void;
}

export function ArticleCard({
  article,
  layoutMode,
  onReadArticle,
  onToggleBookmark,
}: ArticleCardProps) {
  const isBookmarked = article.bookmarked;

  if (layoutMode === "grid") {
    return (
      <div className="card-pastel-support rounded-2xl p-5 hover:border-lime-400 hover:shadow-md transition-all flex flex-col justify-between group text-left">
        <div className="space-y-4">
          <Link
            href={`/blog/${article.slug}`}
            className="aspect-video rounded-2xl overflow-hidden relative cursor-pointer bg-slate-100 dark:bg-slate-800 block"
          >
            <Image
              src={article.coverImage}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
              unoptimized={article.coverImage?.startsWith("data:")}
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              alt={article.title}
            />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase shadow-sm">
              {article.category}
            </span>
          </Link>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono mb-2">
              <span>{article.date}</span> • <span>{article.readTime}</span>
            </div>
            <Link href={`/blog/${article.slug}`} className="block">
              <h3 className="font-semibold font-serif text-lg text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 transition-colors cursor-pointer line-clamp-2">
                {article.title}
              </h3>
            </Link>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
              {article.excerpt}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/70">
          <div className="flex items-center gap-2.5">
            <Image
              src={article.authorAvatar}
              width={28}
              height={28}
              unoptimized={article.authorAvatar?.startsWith("data:")}
              className="w-7 h-7 rounded-full border border-lime-400 object-cover"
              alt={article.author}
            />
            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
              {article.author}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => onToggleBookmark(article.id, e)}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-lime-700 dark:hover:text-lime-400 transition"
              title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
              type="button"
            >
              {isBookmarked ? (
                <Bookmark className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 fill-lime-700 dark:fill-lime-400" strokeWidth={2} />
              ) : (
                <Bookmark className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </button>
            <Link
              href={`/blog/${article.slug}`}
              className="text-xs font-medium text-lime-700 dark:text-lime-400 hover:text-lime-800 dark:hover:text-lime-300 flex items-center gap-1 hover:underline"
            >
              Read <ArrowRight className="w-3 h-3" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Default: List View
  return (
    <div className="card-pastel-support rounded-2xl p-5 hover:border-lime-400 hover:shadow-md transition-all flex flex-col sm:flex-row items-center gap-6 group text-left">
      <Link
        href={`/blog/${article.slug}`}
        className="w-full sm:w-56 aspect-video shrink-0 rounded-2xl overflow-hidden relative cursor-pointer bg-slate-100 dark:bg-slate-800 block"
      >
        <Image
          src={article.coverImage}
          fill
          sizes="(max-width: 640px) 100vw, 224px"
          unoptimized={article.coverImage?.startsWith("data:")}
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          alt={article.title}
        />
        <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase shadow-sm">
          {article.category}
        </span>
      </Link>

      <div className="flex-1 space-y-2 w-full">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <span>{article.date}</span> • <span>{article.readTime}</span>
          </div>
          <button
            onClick={(e) => onToggleBookmark(article.id, e)}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition p-1 text-slate-400 dark:text-slate-500"
            title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
            type="button"
          >
            {isBookmarked ? (
              <Bookmark className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 fill-lime-700 dark:fill-lime-400" strokeWidth={2} />
            ) : (
              <Bookmark className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <Link href={`/blog/${article.slug}`} className="block">
          <h3 className="font-semibold font-serif text-lg sm:text-xl text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 transition-colors cursor-pointer line-clamp-2 leading-[1.25]">
            {article.title}
          </h3>
        </Link>
        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {article.excerpt}
        </p>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Image
              src={article.authorAvatar}
              width={24}
              height={24}
              unoptimized={article.authorAvatar?.startsWith("data:")}
              className="w-6 h-6 rounded-full border border-lime-400 object-cover"
              alt={article.author}
            />
            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
              {article.author}
            </span>
          </div>
          <button
            onClick={() => onReadArticle(article)}
            className="text-xs font-medium text-lime-700 dark:text-lime-400 hover:text-lime-800 dark:hover:text-lime-300 flex items-center gap-1.5 hover:underline"
            type="button"
          >
            <span>Read article</span>
            <ArrowRight className="w-3 h-3" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
