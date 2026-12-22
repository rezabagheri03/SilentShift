"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiDelete } from "@/lib/api-client";
import { ChevronDownIcon, SearchIcon } from "@/components/ui/Icons";
import { TrashIcon } from "@/components/admin/icons";

const filterButton =
  "relative h-11 rounded-[8px] border border-admin-line bg-admin-card text-white outline-none focus:border-admin-gold transition-colors";

export function PodcastRowActions({ id, slug }: { id: number; slug: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const remove = async () => {
    if (!confirm("این پادکست حذف شود؟ این کار قابل بازگشت نیست.")) return;
    setBusy(true);
    try {
      await apiDelete(`/api/admin/podcasts/${id}`);
      setOpen(false);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در حذف");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(slug).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex w-[136px] items-center justify-center" ref={ref} dir="ltr">
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="عملیات بیشتر"
            className="grid h-8 w-8 place-items-center rounded-[7px] bg-[#242424] text-white hover:text-admin-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <circle cx="10" cy="4.2" r="1.6" />
              <circle cx="10" cy="10" r="1.6" />
              <circle cx="10" cy="15.8" r="1.6" />
            </svg>
          </button>
          {open && (
            <div className="absolute left-0 top-full z-30 mt-1 w-40 rounded-lg border border-admin-line bg-admin-card p-1 text-right shadow-xl">
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] text-admin-danger hover:bg-[#2a1616] disabled:opacity-50"
              >
                <TrashIcon size={15} />
                حذف پادکست
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "کپی شد" : "کپی شناسه"}
          className="grid h-8 w-8 place-items-center rounded-[7px] text-white hover:bg-[#242424] hover:text-admin-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="6.67" y="6.67" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.33 3.33A1.5 1.5 0 0 0 11.83 2H4.5A1.5 1.5 0 0 0 3 3.5v7.33a1.5 1.5 0 0 0 1.33 1.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>

        <Link
          href={`/admin/podcasts/${id}`}
          aria-label="ویرایش پادکست"
          className="grid h-8 w-8 place-items-center rounded-[7px] text-white hover:bg-[#242424] hover:text-admin-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2.5 17.5h4L16.5 7.5a2.5 2.5 0 0 0-3.5-3.5L3 14l-.5 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="m11.25 6.25 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Link>
      </div>
    </div>
  );
}

export function PodcastListFilters({
  q,
  category,
  season,
  categories,
  seasons,
}: {
  q: string;
  category: string;
  season: string;
  categories: { value: string; label: string }[];
  seasons: number[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(q);

  useEffect(() => setQuery(q), [q]);

  const apply = (next: Record<string, string>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete("page");
    const qs = sp.toString();
    router.push(`/admin/podcasts${qs ? `?${qs}` : ""}`);
  };

  const selectClass = `${filterButton} w-full cursor-pointer appearance-none pr-3 pl-10 text-[14px] leading-5`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply({ q: query.trim() });
      }}
      className="flex flex-wrap items-center gap-4"
    >
      <label className="relative block h-11 w-full md:w-[552px]">
        <span className="sr-only">جست‌وجو در عنوان یا توضیحات پادکست</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جست‌وجو در عنوان یا توضیحات پادکست..."
          className={`${filterButton} w-full pr-[46px] pl-4 text-[14px] leading-5 placeholder:text-text-secondary`}
        />
        <button
          type="submit"
          aria-label="جست‌وجو"
          className="absolute right-3 top-1/2 grid h-[22px] w-[22px] -translate-y-1/2 place-items-center text-white hover:text-admin-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-admin-gold transition-colors"
        >
          <SearchIcon size={22} />
        </button>
      </label>

      <label className="relative block h-11 w-full md:w-[268px]">
        <select
          aria-label="دسته‌بندی"
          value={category}
          onChange={(e) => apply({ category: e.target.value })}
          className={selectClass}
        >
          <option value="">همه دسته‌بندی‌ها</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
      </label>

      <label className="relative block h-11 w-full md:w-[268px]">
        <select
          aria-label="فصل"
          value={season}
          onChange={(e) => apply({ season: e.target.value })}
          className={selectClass}
        >
          <option value="">همه فصل‌ها</option>
          {seasons.map((s) => (
            <option key={s} value={String(s)}>
              فصل {s.toLocaleString("fa-IR")}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
      </label>
    </form>
  );
}

export function PodcastPageSize({ limit }: { limit: number }) {
  const params = useSearchParams();

  return (
    <div className="flex items-center gap-3">
      <span className="text-[14px] leading-5 text-text-secondary">نمایش در هر صفحه:</span>
      <label className="relative flex h-9 w-20 items-center rounded-[8px] border border-admin-line bg-admin-card px-2">
        <select
          aria-label="تعداد نمایش در هر صفحه"
          value={String(limit)}
          onChange={(e) => {
            const v = e.target.value;
            const sp = new URLSearchParams(params.toString());
            sp.delete("page");
            if (v === "10") sp.delete("limit");
            else sp.set("limit", v);
            const qs = sp.toString();
            window.location.href = `/admin/podcasts${qs ? `?${qs}` : ""}`;
          }}
          className="w-full cursor-pointer appearance-none bg-transparent text-[14px] leading-5 text-white outline-none"
        >
          {[10, 15, 20, 25].map((n) => (
            <option key={n} value={String(n)} className="bg-admin-card text-white">
              {n.toLocaleString("fa-IR")}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={18} className="pointer-events-none absolute left-2 text-text-secondary" />
      </label>
    </div>
  );
}
