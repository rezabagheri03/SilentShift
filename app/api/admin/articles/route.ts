import { z } from "zod";
import { ok, fail } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { createArticle, listArticles, countArticlesByStatus } from "@/lib/repos/articles";
import { setArticleTags } from "@/lib/repos/tags";
import { slugify } from "@/lib/utils";
import { db } from "@/lib/db";
import type { Article } from "@/lib/types";

export const dynamic = "force-dynamic";

const Body = z.object({
  title: z.string().min(2),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  body: z.string().min(10),
  cover_url: z.string().optional(),
  author: z.string().optional(),
  category_id: z.number().int().nullable().optional(),
  read_time_minutes: z.number().int().min(1).nullable().optional(),
  tag_ids: z.array(z.number().int()).optional(),
  status: z.enum(["published", "draft", "scheduled"]).optional(),
  published_at: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);
  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? undefined;
  const q = url.searchParams.get("q") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const author = url.searchParams.get("author") ?? undefined;
  const page = Number(url.searchParams.get("page") ?? 1) || 1;
  const list = listArticles({
    limit: 10,
    page,
    status: status && status !== "all" ? status : undefined,
    q,
    category,
    author,
    includeUnpublished: true,
  });
  return ok({ ...list, counts: countArticlesByStatus() });
}

export async function POST(req: Request) {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return fail("درخواست نامعتبر است", 400);
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "ورودی نامعتبر است", 400);

  const data = parsed.data;
  const slug = data.slug && data.slug.trim() ? slugify(data.slug) : slugify(data.title);
  const { tag_ids, ...articleData } = data;
  try {
    let created!: Article;
    db.transaction(() => {
      created = createArticle({ ...articleData, slug });
      if (tag_ids) setArticleTags(created.id, tag_ids);
    })();
    return ok(created, { status: 201 });
  } catch (e: any) {
    const message = String(e?.message ?? "");
    if (message.includes("UNIQUE")) return fail("این شناسه قبلاً ثبت شده است", 409);
    if (message.includes("FOREIGN KEY")) return fail("دسته یا تگ انتخاب‌شده معتبر نیست", 400);
    console.error("[articles:create]", e);
    return fail("خطا در ایجاد روایت", 500);
  }
}
