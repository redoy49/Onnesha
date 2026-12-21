import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getArticleBySlug } from "@/lib/db/articles-store";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth";
import { ArticleEditorStudio } from "@/components/article-editor-studio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function EditArticlePage({ params }: Props) {
  const cookieStore = await cookies();
  const isAdmin = verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

  if (!isAdmin) {
    redirect("/dashboard");
  }

  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const article = await getArticleBySlug(decodedSlug);

  if (!article) {
    notFound();
  }

  return <ArticleEditorStudio initialArticle={article} />;
}
