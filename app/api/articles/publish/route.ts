import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { publishArticle } from "@/lib/db/articles-store";
import { isCronOrAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const id = body.id;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing required article id" },
        { status: 400 }
      );
    }

    const updated = await publishArticle(id);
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
      message: `Article "${updated.title}" successfully published live!`,
    });
  } catch (err) {
    console.error("POST /api/articles/publish error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to publish article" },
      { status: 500 }
    );
  }
}
