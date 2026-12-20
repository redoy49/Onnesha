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

  const articleEntries = publishedArticles.map((post) => {
    const parsedDate = Date.parse(post.date);
    return {
      url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: Number.isNaN(parsedDate) ? new Date() : new Date(parsedDate),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });

  const categoryEntries = CATEGORY_LIST.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    ...categoryEntries,
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.4,
    },
    ...articleEntries,
  ];
}
