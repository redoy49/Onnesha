import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAllArticles, getArticleBySlug } from "@/lib/db/articles-store";
import { Header } from "@/components/header";
import { ArticleReader } from "@/components/article-reader";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth";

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

  return {
    title: article.title,
    description: article.metaDescription || article.excerpt,
    keywords: article.tags,
    authors: [{ name: article.author }],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: article.title,
      description: article.metaDescription || article.excerpt,
      images: [{ url: article.coverImage, alt: article.title }],
      type: "article",
      publishedTime: article.date,
      authors: [article.author],
      locale: "bn_BD",
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.metaDescription || article.excerpt,
      images: [article.coverImage],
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
    .sort((a, b) => (a.category === article.category ? -1 : 1))
    .slice(0, 2);

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");
  const articleUrl = `${baseUrl}/blog/${encodeURIComponent(article.slug)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": article.category === "AI & Tech" || article.category === "Coding & Tech" ? "TechArticle" : "BlogPosting",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: [article.coverImage],
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: "bn-BD",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Person",
      name: article.author,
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
        item: `${baseUrl}/?category=${encodeURIComponent(article.category)}`,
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
