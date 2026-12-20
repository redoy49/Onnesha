import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { CATEGORY_LIST, getCategoryBySlug } from "@/lib/categories";
import { getCachedArticleSummaries } from "@/lib/db/articles-store";
import { ArrowLeft, Layers } from "lucide-react";
import { CategoryArticlesGrid } from "@/components/category-articles-grid";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  return CATEGORY_LIST.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${cat.title} — ${cat.banglaTitle}`,
    description: cat.description,
    keywords: cat.keywords,
    alternates: {
      canonical: `/category/${cat.slug}`,
      types: {
        "application/rss+xml": "/rss.xml",
      },
    },
    openGraph: {
      title: `${cat.title} | Onnesha`,
      description: cat.description,
      url: `/category/${cat.slug}`,
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${cat.title} | Onnesha`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cat.title} | Onnesha`,
      description: cat.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const allArticles = await getCachedArticleSummaries();
  const articles = allArticles.filter(
    (a) => a.status !== "draft" && cat.matchCategories.includes(a.category)
  );

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${cat.title} | Onnesha`,
    description: cat.description,
    url: `${baseUrl}/category/${cat.slug}`,
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 w-full space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-lime-700 dark:hover:text-lime-400 transition"
          >
            <ArrowLeft className="w-3 h-3" strokeWidth={2} />
            <span>Back to All Stories</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2">
            {CATEGORY_LIST.map((other) => (
              <Link
                key={other.slug}
                href={`/category/${other.slug}`}
                className={`px-3 py-1 rounded-full text-xs transition ${
                  other.slug === cat.slug
                    ? "bg-lime-400 text-slate-800 font-medium"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-lime-400"
                }`}
              >
                {other.title}
              </Link>
            ))}
          </div>
        </div>

        <section className="p-6 sm:p-8 rounded-2xl card-pastel-primary space-y-2 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-950/60 border border-lime-300 dark:border-lime-700/60 text-lime-900 dark:text-lime-300 text-xs font-mono font-medium uppercase">
            <Layers className="w-3.5 h-3.5" strokeWidth={2} />
            <span>{cat.title}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
            {cat.banglaTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {cat.description}
          </p>
        </section>

        <CategoryArticlesGrid articles={articles} categoryTitle={cat.title} />
      </main>
    </div>
  );
}
