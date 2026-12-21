"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Article } from "@/types/article";

interface HeroBannerProps {
  featuredArticle: Article;
  onReadArticle?: (article: Article) => void;
}

export function HeroBanner({ featuredArticle }: HeroBannerProps) {
  return (
    <section id="heroSection" className="pt-6 sm:pt-8 pb-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 text-left">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lime-100 dark:bg-lime-500/15 border border-lime-300 dark:border-lime-500/40 text-lime-900 dark:text-lime-300 text-xs font-medium uppercase tracking-wider shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600 dark:bg-lime-400 animate-pulse"></span>
            FEATURED TECH DISPATCH
          </div>
          <Link href={`/blog/${featuredArticle.slug}`} className="block">
            <h1 className="hero-title font-semibold font-serif text-2xl sm:text-3xl lg:text-[2.75rem] leading-[1.15] text-slate-800 dark:text-slate-100 tracking-tight cursor-pointer hover:text-lime-700 dark:hover:text-lime-400 transition-colors">
              {featuredArticle.title}
            </h1>
          </Link>
        </div>

        {/* Top Right Author Snippet */}
        <div className="flex items-center gap-4 border-l-2 border-lime-400 pl-4 py-1">
          <Image
            src={featuredArticle.authorAvatar}
            width={48}
            height={48}
            unoptimized={featuredArticle.authorAvatar?.startsWith("data:")}
            className="w-12 h-12 rounded-full object-cover border-2 border-lime-400 shrink-0"
            alt={featuredArticle.author}
          />
          <div className="text-xs space-y-0.5">
            <p className="text-slate-500 dark:text-slate-400 font-mono">Editorial Dispatch • {featuredArticle.readTime}</p>
            <p className="font-medium text-slate-800 dark:text-slate-200">
              By {featuredArticle.author} • {featuredArticle.date}
            </p>
            <Link
              href={`/blog/${featuredArticle.slug}`}
              className="text-lime-700 dark:text-lime-400 hover:text-lime-800 dark:hover:text-lime-300 font-medium text-xs hover:underline flex items-center gap-1 transition-colors"
            >
              Read full story <ArrowRight className="w-3 h-3" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      {/* Wide Curved Hero Visual Banner */}
      <div className="space-y-4">
        <Link
          href={`/blog/${featuredArticle.slug}`}
          className="relative rounded-3xl sm:rounded-[2.5rem] overflow-hidden group cursor-pointer border border-slate-200/90 dark:border-slate-800/80 shadow-md block"
        >
          <div className="aspect-video md:aspect-[31/16] w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
            <Image
              src={featuredArticle.coverImage}
              alt={featuredArticle.title || "Hero Architecture Visual"}
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1200px"
              unoptimized={featuredArticle.coverImage?.startsWith("data:")}
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          </div>
        </Link>

        {/* Single-line Tags Below Cover Image */}
        {featuredArticle.tags?.length > 0 && (
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {featuredArticle.tags.slice(0, 5).map((tag, i) => (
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
      </div>
    </section>
  );
}
