import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAllArticles, getCachedArticleSummaries, saveArticle, updateArticleByIdOrSlug } from "@/lib/db/articles-store";
import { Article } from "@/types/article";
import { sanitizeEditorialHtml } from "@/lib/sanitize";
import { isAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const isSummary = new URL(req.url).searchParams.get("summary") === "1";
    const allArticles = isSummary ? await getCachedArticleSummaries() : await getAllArticles();
    const isAdmin = isAdminAuthorized(req);
    const articles = isAdmin ? allArticles : allArticles.filter((a) => a.status !== "draft");
    return NextResponse.json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (err) {
    console.error("GET /api/articles error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch articles" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const json = (await req.json()) as any;
    
    // Support bulk sync from admin dashboard
    if (json && Array.isArray(json.articles)) {
      for (const a of json.articles) {
        if (a && a.title && a.body) {
          await saveArticle({ ...a, body: sanitizeEditorialHtml(a.body) });
        }
      }
      revalidateTag("articles", "max");
      revalidatePath("/", "layout");
      return NextResponse.json({
        success: true,
        count: json.articles.length,
      });
    }

    const body = json as Article;
    if (!body || !body.title || !body.body) {
      return NextResponse.json(
        { success: false, error: "Missing required article title or body" },
        { status: 400 }
      );
    }

    const saved = await saveArticle({ ...body, body: sanitizeEditorialHtml(body.body) });
    revalidateTag("articles", "max");
    revalidatePath("/", "layout");
    revalidatePath(`/blog/${saved.slug}`, "page");
    return NextResponse.json({
      success: true,
      article: saved,
    });
  } catch (err) {
    console.error("POST /api/articles error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to save article" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const json = (await req.json()) as {
      idOrSlug?: string | number;
      id?: string | number;
      slug?: string;
      patch?: Partial<Article>;
    } & Partial<Article>;

    const targetId = json?.idOrSlug ?? json?.id ?? json?.slug;
    if (!targetId) {
      return NextResponse.json(
        { success: false, error: "Missing article id or slug" },
        { status: 400 }
      );
    }

    const rawPatch: Partial<Article> = json.patch ? { ...json.patch } : { ...json };
    delete (rawPatch as any).idOrSlug;
    delete (rawPatch as any).patch;

    if (typeof rawPatch.body === "string") {
      rawPatch.body = sanitizeEditorialHtml(rawPatch.body);
    }

    const updated = await updateArticleByIdOrSlug(targetId, rawPatch);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    revalidateTag("articles", "max");
    revalidatePath("/", "layout");
    revalidatePath(`/blog/${updated.slug}`, "page");

    return NextResponse.json({
      success: true,
      article: updated,
    });
  } catch (err) {
    console.error("PATCH /api/articles error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update article" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const status = url.searchParams.get("status");

    if (id) {
      const { deleteArticle } = await import("@/lib/db/articles-store");
      await deleteArticle(id);
      revalidateTag("articles", "max");
      revalidatePath("/", "layout");
      return NextResponse.json({ success: true, message: `Article ${id} deleted` });
    }

    if (status === "draft") {
      const { deleteDraftArticles } = await import("@/lib/db/articles-store");
      await deleteDraftArticles();
      revalidateTag("articles", "max");
      revalidatePath("/", "layout");
      return NextResponse.json({ success: true, message: "All drafts deleted successfully" });
    }

    const { clearAllArticles } = await import("@/lib/db/articles-store");
    await clearAllArticles();
    revalidateTag("articles", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, message: "All articles cleared successfully" });
  } catch (err) {
    console.error("DELETE /api/articles error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete articles" },
      { status: 500 }
    );
  }
}
