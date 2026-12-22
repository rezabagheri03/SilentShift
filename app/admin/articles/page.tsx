import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { listArticles, countArticlesByStatus } from "@/lib/repos/articles";
import { PlusIcon, ChevronDownIcon } from "@/components/ui/Icons";
import { ArticleFilters } from "@/components/admin/ArticleFilters";
import { ArticleRowActions } from "@/components/admin/ArticleRowActions";
import { ArticleStatusPill } from "@/components/admin/StatusPill";
import { faNum, faDateNumeric, faTime } from "@/lib/admin-format";

export const dynamic = "force-dynamic";

type Params = {
  status?: string;
  q?: string;
  author?: string;
  category?: string;
  page?: string;
};

const chevron = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default async function AdminArticles({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const status = sp.status && sp.status !== "all" ? sp.status : undefined;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const limit = 10;

  const list = listArticles({
    status,
    q: sp.q,
    author: sp.author,
    category: sp.category,
    page,
    limit,
    includeUnpublished: true,
  });
  const counts = countArticlesByStatus();

  const categories = db.prepare("SELECT slug, name FROM categories ORDER BY name").all() as {
    slug: string;
    name: string;
  }[];
  const authors = (
    db.prepare("SELECT DISTINCT author FROM articles WHERE author IS NOT NULL ORDER BY author").all() as {
      author: string;
    }[]
  ).map((a) => a.author);

  const tabs = [
    { key: "all", label: "همه", count: counts.all },
    { key: "published", label: "منتشرشده", count: counts.published },
    { key: "draft", label: "پیش‌نویس", count: counts.draft },
    { key: "scheduled", label: "زمان‌بندی‌شده", count: counts.scheduled },
  ];

  const hrefFor = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const base: Record<string, string | undefined> = {
      status: sp.status,
      q: sp.q,
      author: sp.author,
      category: sp.category,
      page: sp.page,
      ...patch,
    };
    for (const [k, v] of Object.entries(base)) {
      if (v && !(k === "page" && v === "1")) next.set(k, v);
    }
    const qs = next.toString();
    return `/admin/articles${qs ? `?${qs}` : ""}`;
  };

  const pageLink = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (v && k !== "page") next.set(k, v);
    if (p > 1) next.set("page", String(p));
    const qs = next.toString();
    return `/admin/articles${qs ? `?${qs}` : ""}`;
  };

  const pageNumbers = Array.from({ length: Math.min(5, list.total_pages) }, (_, i) => {
    const start = Math.max(1, Math.min(page - 2, list.total_pages - 4));
    return start + i;
  }).filter((p) => p <= list.total_pages);

  const ghostBtn =
    "grid h-[38px] w-[38px] place-items-center rounded-[8px] border border-admin-line bg-admin-card text-white text-[14px] leading-5 hover:border-admin-gold/60 transition-colors";

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:min-h-[72px] gap-4">
        <div className="text-right">
          <h1 className="text-[30px] leading-[38px] font-semibold text-white">مقالات</h1>
          <p className="mt-1 text-[14px] leading-5 text-text-secondary">مدیریت و انتشار مقالات سایت</p>
        </div>
        <Link
          href="/admin/articles/new"
          className="inline-flex h-[52px] w-[174px] items-center justify-center gap-2 rounded-[10px] bg-admin-gold text-[16px] leading-6 font-medium text-black hover:bg-admin-goldHover transition-colors shrink-0"
        >
          <PlusIcon size={24} />
          ایجاد مقاله
        </Link>
      </header>

      {/* Status tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => {
          const active = t.key === "all" ? !status : status === t.key;
          return (
            <Link
              key={t.key}
              href={hrefFor({ status: t.key, page: undefined })}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-12 w-[calc(50%-4px)] sm:w-[180px] items-center justify-center rounded-[8px] text-[16px] leading-6 font-medium transition-colors ${
                active
                  ? "bg-admin-gold text-black"
                  : "bg-admin-card text-white hover:bg-admin-cardAlt"
              }`}
            >
              {t.label} ({faNum(t.count)})
            </Link>
          );
        })}
      </div>

      <ArticleFilters
        categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
        authors={authors.map((a) => ({ value: a, label: a }))}
      />

      {/* Table */}
      <div className="overflow-hidden rounded-[12px] border border-admin-line bg-[#0a0a0a]">
        <div className="overflow-x-auto">
          <div role="table" aria-label="فهرست مقالات" className="min-w-[1000px]">
            <div
              role="row"
              className="flex h-[55px] items-center gap-3 border-b border-admin-line bg-admin-card px-3 text-[14px] leading-5 text-white"
            >
              <div role="columnheader" className="flex-1 truncate pr-[84px] text-right">
                عنوان مقاله
              </div>
              <div role="columnheader" className="w-[144px] text-center">
                وضعیت
              </div>
              <div role="columnheader" className="w-[114px] text-center">
                نویسنده
              </div>
              <div role="columnheader" className="w-[140px] text-center">
                تاریخ انتشار
              </div>
              <div role="columnheader" className="w-[152px] text-center">
                عملیات
              </div>
            </div>

            <div role="rowgroup">
              {list.items.map((a) => (
                <div
                  key={a.id}
                  role="row"
                  className="flex h-[77px] items-center gap-3 border-b border-admin-line px-3 transition-colors last:border-b-0 hover:bg-[#121212]"
                >
                  <div role="cell" className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="relative h-[54px] w-[72px] shrink-0 overflow-hidden rounded-[8px] bg-admin-cardAlt">
                      {a.cover_url ? (
                        <Image src={a.cover_url} alt="" fill sizes="72px" className="object-cover" />
                      ) : null}
                    </span>
                    <div className="min-w-0 flex-1 text-right">
                      <Link
                        href={`/admin/articles/${a.id}`}
                        className="block truncate text-[16px] leading-6 font-medium text-white hover:text-admin-gold transition-colors"
                      >
                        {a.title}
                      </Link>
                      <p className="mt-1 truncate text-[12px] leading-4 text-text-secondary">
                        {a.category_name ?? "بدون دسته"}
                        {a.read_time_minutes ? ` • ${faNum(a.read_time_minutes)} دقیقه مطالعه` : ""}
                      </p>
                    </div>
                  </div>

                  <div role="cell" className="flex w-[144px] justify-center">
                    <ArticleStatusPill status={a.status} />
                  </div>

                  <div role="cell" className="w-[114px] truncate text-center text-[14px] leading-5 text-white">
                    {a.author || "—"}
                  </div>

                  <div role="cell" className="w-[140px] text-center">
                    {a.status === "draft" ? (
                      <span className="text-[14px] leading-5 text-white">—</span>
                    ) : (
                      <>
                        <span className="block text-[14px] leading-5 text-white">
                          {faDateNumeric(a.published_at)}
                        </span>
                        <span className="mt-1 block text-[12px] leading-4 text-text-secondary">
                          {faTime(a.published_at)}
                        </span>
                      </>
                    )}
                  </div>

                  <div role="cell" className="flex w-[152px] justify-center">
                    <ArticleRowActions id={a.id} slug={a.slug} />
                  </div>
                </div>
              ))}

              {list.items.length === 0 && (
                <div className="flex h-[148px] items-center justify-center px-3 text-[14px] leading-5 text-text-secondary">
                  مقاله‌ای با این فیلترها پیدا نشد.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: pagination + page size */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <nav className="flex items-center gap-2" aria-label="صفحه‌بندی">
            <Link
              href={pageLink(Math.max(1, page - 1))}
              aria-disabled={page <= 1}
              className={`${ghostBtn} ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
            >
              {chevron("M9 6l6 6-6 6")}
              <span className="sr-only">قبلی</span>
            </Link>
            {pageNumbers.map((p) => (
              <Link
                key={p}
                href={pageLink(p)}
                aria-current={p === page ? "page" : undefined}
                className={`${ghostBtn} ${p === page ? "border-admin-gold bg-admin-gold text-black" : ""}`}
              >
                {faNum(p)}
              </Link>
            ))}
            <Link
              href={pageLink(Math.min(list.total_pages, page + 1))}
              aria-disabled={page >= list.total_pages}
              className={`${ghostBtn} ${page >= list.total_pages ? "pointer-events-none opacity-40" : ""}`}
            >
              {chevron("M15 6l-6 6 6 6")}
              <span className="sr-only">بعدی</span>
            </Link>
          </nav>
          <span className="text-[14px] leading-5 text-text-secondary">
            صفحه {faNum(list.page)} از {faNum(list.total_pages)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[14px] leading-5 text-text-secondary">نمایش در هر صفحه:</span>
          <span className="flex h-9 w-20 items-center justify-end gap-3 rounded-[8px] border border-admin-line bg-admin-card px-2 text-[14px] leading-5 text-white">
            {faNum(limit)}
            <ChevronDownIcon size={18} className="text-text-secondary" />
          </span>
        </div>
      </div>
    </div>
  );
}
