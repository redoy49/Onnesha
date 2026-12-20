import { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/db/articles-store";
import { CATEGORY_LIST } from "@/lib/categories";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");

  const all = await getAllArticles();
  const publishedArticles = all.filter((a) => a.status !== "draft");

  const parseArticleDate = (dateStr: string): Date | undefined => {
    const trimmed = dateStr.trim();
    const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed);
    const ms = Date.parse(hasTz ? trimmed : `${trimmed} UTC`);
    const fallbackMs = Number.isNaN(ms) ? Date.parse(trimmed) : ms;
    return Number.isNaN(fallbackMs) ? undefined : new Date(fallbackMs);
  };

  const articleDates = publishedArticles
    .map((p) => parseArticleDate(p.date))
    .filter((d): d is Date => Boolean(d));
  const latestArticleDate = articleDates.length
    ? new Date(Math.max(...articleDates.map((d) => d.getTime())))
    : new Date("2026-12-01T00:00:00.000Z");

  const articleEntries = publishedArticles.map((post) => {
    const parsed = parseArticleDate(post.date);
    return {
      url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: parsed ?? latestArticleDate,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });

  const categoryEntries = CATEGORY_LIST.map((cat) => {
    const catDates = publishedArticles
      .filter((a) => cat.matchCategories.includes(a.category))
      .map((p) => parseArticleDate(p.date))
      .filter((d): d is Date => Boolean(d));
    const catLatest = catDates.length
      ? new Date(Math.max(...catDates.map((d) => d.getTime())))
      : latestArticleDate;

    return {
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: catLatest,
      changeFrequency: "daily" as const,
      priority: 0.85,
    };
  });

  return [
    {
      url: baseUrl,
      lastModified: latestArticleDate,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    ...categoryEntries,
    {
      url: `${baseUrl}/about`,
      lastModified: latestArticleDate,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: latestArticleDate,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: latestArticleDate,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    },
    ...articleEntries,
  ];
}
