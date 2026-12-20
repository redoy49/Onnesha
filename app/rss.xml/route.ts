import { NextResponse } from "next/server";
import { getAllArticles } from "@/lib/db/articles-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(raw?: string): string {
  if (!raw) return new Date().toUTCString();
  const trimmed = raw.trim();
  const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed);
  const ms = Date.parse(hasTz ? trimmed : `${trimmed} UTC`);
  const fallbackMs = Number.isNaN(ms) ? Date.parse(trimmed) : ms;
  return Number.isNaN(fallbackMs) ? new Date().toUTCString() : new Date(fallbackMs).toUTCString();
}

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");

  const all = await getAllArticles();
  const published = all.filter((a) => a.status !== "draft");

  const itemsXml = published
    .map((article) => {
      const url = `${baseUrl}/blog/${encodeURIComponent(article.slug)}`;
      const description = article.metaDescription || article.excerpt || "";
      const categoriesXml = [article.category, ...(article.tags || [])]
        .filter(Boolean)
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${toRfc822(article.date)}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        categoriesXml,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Onnesha</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Insightful Bangla and English stories on AI &amp; Tech, Education, Islam, and Narsingdi.</description>
    <language>bn-BD</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
