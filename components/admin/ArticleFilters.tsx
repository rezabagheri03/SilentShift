"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchIcon, ChevronDownIcon } from "@/components/ui/Icons";

type Option = { value: string; label: string };

const selectClass =
  "appearance-none h-11 w-full rounded-[8px] bg-admin-card border border-admin-line pr-3 pl-10 text-[14px] leading-5 text-white outline-none focus:border-admin-gold transition-colors cursor-pointer";

export function ArticleFilters({
  categories,
  authors,
}: {
  categories: Option[];
  authors: Option[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  useEffect(() => setQ(params.get("q") ?? ""), [params]);

  const apply = (next: Record<string, string>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete("page");
    router.push(`/admin/articles?${sp.toString()}`);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply({ q });
      }}
      className="grid grid-cols-1 md:grid-cols-[1fr_268px_268px] gap-4"
    >
      <label className="relative block">
        <span className="sr-only">جست‌وجو در عنوان مقاله</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جست‌وجو در عنوان مقاله..."
          className="w-full h-11 rounded-[8px] bg-admin-card border border-admin-line pr-[46px] pl-4 text-[14px] leading-5 text-white placeholder:text-text-secondary outline-none focus:border-admin-gold transition-colors"
        />
        <button
          type="submit"
          aria-label="جست‌وجو"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-[22px] h-[22px] grid place-items-center text-white hover:text-admin-gold transition-colors"
        >
          <SearchIcon size={22} />
        </button>
      </label>

      <label className="relative block">
        <span className="sr-only">نویسنده</span>
        <select
          value={params.get("author") ?? ""}
          onChange={(e) => apply({ author: e.target.value })}
          className={selectClass}
        >
          <option value="">همه نویسندگان</option>
          {authors.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
      </label>

      <label className="relative block">
        <span className="sr-only">دسته‌بندی</span>
        <select
          value={params.get("category") ?? ""}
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
    </form>
  );
}
