import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAllArticles, getArticleBySlug } from "@/lib/db/articles-store";
import { Header } from "@/components/header";
import { ArticleReader } from "@/components/article-reader";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth";
import { CATEGORY_LIST } from "@/lib/categories";

function toIsoDate(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed);
  const ms = Date.parse(hasTz ? trimmed : `${trimmed} UTC`);
  const fallbackMs = Number.isNaN(ms) ? Date.parse(trimmed) : ms;
  if (Number.isNaN(fallbackMs)) return undefined;
  return new Date(fallbackMs).toISOString();
}

function resolveOgImageUrl(raw: string | undefined, baseUrl: string): string {
  if (!raw || raw.startsWith("data:")) return `${baseUrl}/opengraph-image`;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return `${baseUrl}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

function detectArticleLanguage(title: string, excerpt?: string): "bn-BD" | "en-US" {
  return /[\u0980-\u09FF]/.test(`${title} ${excerpt || ""}`) ? "bn-BD" : "en-US";
}

function getCategorySlug(categoryName: string): string | undefined {
  return CATEGORY_LIST.find(
    (c) =>
      c.name.toLowerCase() === categoryName.toLowerCase() ||
      c.matchCategories.some((m) => m.toLowerCase() === categoryName.toLowerCase())
  )?.slug;
}

async function isServerAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article || (article.status === "draft" && !(await isServerAdmin()))) {
    return {
      title: "Story Not Found",
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");
  const canonicalUrl = `${baseUrl}/blog/${encodeURIComponent(article.slug)}`;
  const ogImageUrl = resolveOgImageUrl(article.coverImage, baseUrl);
  const isoPublished = toIsoDate(article.date);
  const lang = detectArticleLanguage(article.title, article.excerpt);

  return {
    title: article.title,
    description: article.metaDescription || article.excerpt,
    keywords: article.tags,
    authors: [{ name: article.author, url: `${baseUrl}/about` }],
    alternates: {
      canonical: canonicalUrl,
      types: {
        "application/rss+xml": `${baseUrl}/rss.xml`,
      },
    },
    openGraph: {
      title: article.title,
      description: article.metaDescription || article.excerpt,
      url: canonicalUrl,
      siteName: "Onnesha",
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: article.title }],
      type: "article",
      ...(isoPublished ? { publishedTime: isoPublished, modifiedTime: isoPublished } : {}),
      authors: [article.author],
      section: article.category,
      tags: article.tags,
      locale: lang === "bn-BD" ? "bn_BD" : "en_US",
      alternateLocale: [lang === "bn-BD" ? "en_US" : "bn_BD"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.metaDescription || article.excerpt,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article || (article.status === "draft" && !(await isServerAdmin()))) {
    notFound();
  }

  // Find 2 recommended next published stories (prioritize same category)
  const allArticles = await getAllArticles();
  const relatedArticles = allArticles
    .filter((a) => a.slug !== slug && a.status !== "draft")
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 2);

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");
  const articleUrl = `${baseUrl}/blog/${encodeURIComponent(article.slug)}`;
  const ogImageUrl = resolveOgImageUrl(article.coverImage, baseUrl);
  const isoPublished = toIsoDate(article.date);
  const lang = detectArticleLanguage(article.title, article.excerpt);
  const catSlug = getCategorySlug(article.category);
  const categoryUrl = catSlug
    ? `${baseUrl}/category/${catSlug}`
    : `${baseUrl}/?category=${encodeURIComponent(article.category)}`;
  const authorImageUrl =
    article.authorAvatar && !article.authorAvatar.startsWith("data:")
      ? resolveOgImageUrl(article.authorAvatar, baseUrl)
      : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": article.category === "AI & Tech" || article.category === "Coding & Tech" ? "TechArticle" : "BlogPosting",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: [ogImageUrl],
    ...(isoPublished ? { datePublished: isoPublished, dateModified: isoPublished } : {}),
    inLanguage: lang,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Person",
      name: article.author,
      url: `${baseUrl}/about`,
      ...(authorImageUrl ? { image: authorImageUrl } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: "Onnesha",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/onnesha_logo.png`,
      },
    },
    citation: (article.sources || []).map((s) => s.url),
    keywords: (article.tags || []).join(", "),
    articleSection: article.category,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        "position": 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        "position": 2,
        name: article.category,
        item: categoryUrl,
      },
      {
        "@type": "ListItem",
        "position": 3,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen w-full relative bg-white dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100">
      {/* Soft Ambient Brand Mesh Glow Top (Contained in dedicated wrapper so window sticky is never broken) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[650px] overflow-hidden z-0">
        <div
          className="w-full h-full dark:hidden"
          style={{
            background: "#ffffff",
            backgroundImage: `
              radial-gradient(
                circle at top center,
                rgba(204, 235, 155, 0.2),
                transparent 70%
              )
            `,
            filter: "blur(80px)",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="hidden dark:block w-full h-full"
          style={{
            background: "#020617",
            backgroundImage: `
              radial-gradient(
                circle at top center,
                rgba(209, 254, 23, 0.12),
                transparent 70%
              )
            `,
            filter: "blur(80px)",
            backgroundRepeat: "no-repeat",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
        <Header stickyMobile={false} />
        <main className="pt-6 sm:pt-8 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1">
          <ArticleReader
            article={article}
            relatedArticles={relatedArticles}
            isModal={false}
          />
        </main>
      </div>
    </div>
  );
}
