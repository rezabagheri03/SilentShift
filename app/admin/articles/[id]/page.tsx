import { notFound } from "next/navigation";
import { getArticleById } from "@/lib/repos/articles";
import { getArticleTags } from "@/lib/repos/tags";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const article = Number.isInteger(id) && id > 0 ? getArticleById(id) : null;
  if (!article) notFound();

  return <ArticleEditor initial={{ ...article, tags: getArticleTags(id) }} />;
}
