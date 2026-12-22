import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import type { Podcast } from "@/lib/types";
import { ArticleStatusPill } from "@/components/admin/StatusPill";
import { PodcastListFilters, PodcastPageSize, PodcastRowActions } from "@/components/admin/PodcastRowActions";
import { faNum, faDateNumeric, faTime } from "@/lib/admin-format";

export const dynamic = "force-dynamic";

type Params = {
  status?: string;
  q?: string;
  category?: string;
  season?: string;
  page?: string;
  limit?: string;
};

const SEASON_SQL = "CAST((COALESCE(p.episode_number, 1) - 1) / 10 AS INTEGER) + 1";

const chevron = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const clockIcon = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="text-text-secondary">
    <circle cx="9" cy="9" r="6.75" stroke="currentColor" strokeWidth="1.35" />
    <path d="M9 5.25V9l2.625 1.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return faNum(m) + ":" + String(s).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export default async function AdminPodcasts({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const status = sp.status && sp.status !== "all" ? sp.status : undefined;
  const q = sp.q?.trim();
  const category = sp.category?.trim();
  const season = sp.season?.trim();
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const limit = Math.min(50, Math.max(1, Number(sp.limit ?? 10) || 10));

  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (status) {
    where.push("p.status = @status");
    params.status = status;
  }
  if (q) {
    where.push("(p.title LIKE @q OR p.subtitle LIKE @q OR p.description LIKE @q OR p.summary LIKE @q)");
    params.q = `%${q}%`;
  }
  if (category) {
    if (/^\d+$/.test(category)) {
      where.push("p.category_id = @categoryId");
      params.categoryId = Number(category);
    } else {
      where.push("c.slug = @category");
      params.category = category;
    }
  }
  if (season && /^\d+$/.test(season)) {
    where.push(`${SEASON_SQL} = @season`);
    params.season = Number(season);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const items = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM podcasts p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY p.published_at DESC, p.id DESC
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit, offset: (page - 1) * limit }) as Podcast[];

  const total = (
    db
      .prepare(
        `SELECT COUNT(*) AS n
         FROM podcasts p
         LEFT JOIN categories c ON c.id = p.category_id
         ${whereSql}`
      )
      .get(params) as { n: number }
  ).n;
  const total_pages = Math.max(1, Math.ceil(total / limit));

  const counts: Record<string, number> = { all: 0, published: 0, draft: 0, scheduled: 0 };
  for (const row of db.prepare("SELECT status, COUNT(*) AS n FROM podcasts GROUP BY status").all() as {
    status: string;
    n: number;
  }[]) {
    counts[row.status] = row.n;
    counts.all += row.n;
  }

  const categories = db.prepare("SELECT slug, name FROM categories ORDER BY name").all() as {
    slug: string;
    name: string;
  }[];
  const seasons = (
    db.prepare(`SELECT DISTINCT ${SEASON_SQL} AS season FROM podcasts p ORDER BY season`).all() as {
      season: number;
    }[]
  ).map((r) => r.season);

  const tabs = [
    { key: "all", label: "همه", count: counts.all },
    { key: "published", label: "منتشرشده", count: counts.published },
    { key: "scheduled", label: "زمان‌بندی‌شده", count: counts.scheduled },
    { key: "draft", label: "پیش‌نویس", count: counts.draft },
  ];

  const hrefFor = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const base: Record<string, string | undefined> = {
      status: sp.status,
      q: sp.q,
      category: sp.category,
      season: sp.season,
      limit: sp.limit,
      ...patch,
    };
    for (const [k, v] of Object.entries(base)) {
      if (v && !(k === "status" && v === "all") && !(k === "limit" && v === "10")) next.set(k, v);
    }
    const qs = next.toString();
    return `/admin/podcasts${qs ? `?${qs}` : ""}`;
  };

  const pageLink = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (v && k !== "page") next.set(k, v);
    if (p > 1) next.set("page", String(p));
    const qs = next.toString();
    return `/admin/podcasts${qs ? `?${qs}` : ""}`;
  };

  const pageNumbers = Array.from({ length: Math.min(5, total_pages) }, (_, i) => {
    const start = Math.max(1, Math.min(page - 2, total_pages - 4));
    return start + i;
  }).filter((p) => p <= total_pages);

  const ghostBtn =
    "grid h-[40px] w-[38px] place-items-center rounded-[8px] border border-admin-line bg-admin-card text-white hover:border-admin-gold/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors";

  return (
    <div className="space-y-6">
      <header className="flex min-h-[72px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="text-right">
          <h1 className="text-[30px] leading-[38px] font-semibold text-white">پادکست‌ها</h1>
          <p className="mt-1 text-[14px] leading-5 text-text-secondary">
            مدیریت و انتشار اپیزودهای پادکست
          </p>
        </div>
        <Link
          href="/admin/podcasts/new"
          className="inline-flex h-[52px] w-[174px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-admin-gold text-[16px] leading-6 font-medium text-black hover:bg-admin-goldHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          ایجاد پادکست
        </Link>
      </header>

      <nav className="flex flex-wrap items-center gap-2" aria-label="فیلتر وضعیت پادکست‌ها">
        {tabs.map((t) => {
          const active = t.key === "all" ? !status : status === t.key;
          return (
            <Link
              key={t.key}
              href={hrefFor({ status: t.key === "all" ? undefined : t.key })}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-12 w-[calc(50%-4px)] items-center justify-center rounded-[8px] text-[16px] leading-6 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold sm:w-[180px] ${
                active ? "bg-admin-gold text-black" : "bg-admin-card text-white hover:bg-admin-cardAlt"
              }`}
            >
              {t.label} ({faNum(t.count)})
            </Link>
          );
        })}
      </nav>

      <PodcastListFilters
        q={sp.q ?? ""}
        category={category ?? ""}
        season={season ?? ""}
        categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
        seasons={seasons}
      />

      <div className="overflow-hidden rounded-[12px] border border-admin-line bg-[#0a0a0a]">
        <div className="overflow-x-auto">
          <div role="table" aria-label="فهرست پادکست‌ها" className="min-w-[1118px]">
            <div
              role="row"
              className="flex h-[55px] items-center gap-3 border-b border-admin-line bg-admin-card px-3 text-[14px] leading-5 text-white"
            >
              <div role="columnheader" className="w-[414px] pr-[88px] text-right">
                عنوان پادکست
              </div>
              <div role="columnheader" className="w-[112px] text-center">
                فصل / اپیزود
              </div>
              <div role="columnheader" className="w-[92px] text-center">
                مدت
              </div>
              <div role="columnheader" className="w-[148px] text-center">
                وضعیت
              </div>
              <div role="columnheader" className="w-[132px] text-center">
                تاریخ انتشار
              </div>
              <div role="columnheader" className="w-[136px] text-center">
                عملیات
              </div>
            </div>

            <div role="rowgroup">
              {items.map((p) => {
                const seasonNumber = Math.ceil((p.episode_number ?? 1) / 10);
                const showDate = p.status !== "draft" && !!p.published_at;
                return (
                  <div
                    key={p.id}
                    role="row"
                    className="flex h-[79px] items-center gap-3 border-b border-admin-line px-3 transition-colors last:h-[78px] last:border-b-0 hover:bg-[#121212]"
                  >
                    <div role="cell" className="flex w-[414px] items-center gap-4">
                      <span className="relative block h-[60px] w-[78px] shrink-0 overflow-hidden rounded-[8px] bg-admin-cardAlt">
                        {p.cover_url ? (
                          <Image src={p.cover_url} alt="" fill sizes="78px" className="object-cover" />
                        ) : null}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-[4px] left-[4px] grid h-[27px] w-[27px] place-items-center rounded-full border border-admin-gold bg-[#242018]"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M5.25 2.92 11.67 7.08 5.25 11.25V2.92Z" stroke="#c9a84c" strokeWidth="1.05" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </span>
                      <div className="min-w-0 flex-1 text-right">
                        <Link
                          href={`/admin/podcasts/${p.id}`}
                          className="block truncate text-[14px] leading-[22px] text-white hover:text-admin-gold transition-colors"
                        >
                          {p.title}
                        </Link>
                        <p className="mt-1 truncate text-[12px] leading-5 text-text-secondary">
                          {p.description ?? p.summary ?? p.subtitle ?? ""}
                        </p>
                      </div>
                    </div>

                    <div role="cell" className="flex w-[112px] flex-col items-center justify-center gap-1">
                      <span className="text-[14px] leading-[22px] text-white">فصل {faNum(seasonNumber)}</span>
                      <span className="text-[12px] leading-5 text-text-secondary">
                        {p.episode_number ? `اپیزود ${faNum(p.episode_number)}` : "—"}
                      </span>
                    </div>

                    <div role="cell" className="flex w-[92px] items-center justify-center gap-2">
                      {clockIcon}
                      <span className="text-[14px] leading-[22px] text-white">
                        {formatDuration(p.duration_seconds)}
                      </span>
                    </div>

                    <div role="cell" className="flex w-[148px] justify-center">
                      <ArticleStatusPill status={p.status} />
                    </div>

                    <div role="cell" className="flex w-[132px] flex-col items-center justify-center gap-1 text-center">
                      {showDate ? (
                        <>
                          <span className="text-[14px] leading-[22px] text-white">
                            {faDateNumeric(p.published_at)}
                          </span>
                          <span className="text-[12px] leading-5 text-text-secondary">
                            {faTime(p.published_at)}
                          </span>
                        </>
                      ) : (
                        <span className="text-[14px] leading-[22px] text-white">—</span>
                      )}
                    </div>

                    <div role="cell" className="w-[136px]">
                      <PodcastRowActions id={p.id} slug={p.slug} />
                    </div>
                  </div>
                );
              })}

              {items.length === 0 && (
                <div className="flex h-[148px] items-center justify-center px-3 text-[14px] leading-5 text-text-secondary">
                  پادکستی با این فیلترها پیدا نشد.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-11 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <nav className="flex items-center gap-2" aria-label="صفحه‌بندی">
            <Link
              href={pageLink(Math.min(total_pages, page + 1))}
              aria-disabled={page >= total_pages}
              aria-label="صفحه بعدی"
              className={`${ghostBtn} ${page >= total_pages ? "pointer-events-none opacity-40" : ""}`}
            >
              {chevron("M6.75 4.5 11.25 9l-4.5 4.5")}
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
              href={pageLink(Math.max(1, page - 1))}
              aria-disabled={page <= 1}
              aria-label="صفحه قبلی"
              className={`${ghostBtn} ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
            >
              {chevron("M11.25 4.5 6.75 9l4.5 4.5")}
            </Link>
          </nav>
          <span className="text-[14px] leading-5 text-text-secondary">
            صفحه {faNum(page)} از {faNum(total_pages)}
          </span>
        </div>

        <PodcastPageSize limit={limit} />
      </div>
    </div>
  );
}
