import { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/db/articles-store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app";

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

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    ...articleEntries,
  ];
}
