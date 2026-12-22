"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiDelete, apiGet, apiPost } from "@/lib/api-client";
import type { ContactMessage } from "@/lib/types";
import { faDateNumeric, faNum, faTime } from "@/lib/admin-format";
import MessageDetailDrawer from "@/components/admin/MessageDetailDrawer";

type Data = {
  contact: ContactMessage[];
  subscribers: { id: number; email: string; subscribed_at: string }[];
  stats?: { total: number; unread: number; read: number };
};

type StatusFilter = "all" | "unread" | "read";
type SubjectFilter = "all" | "with" | "without";
type RangeFilter = "all" | "today" | "7" | "30";

function MailIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="5" width="25" height="20" rx="2" />
      <path d="m2.5 7.5 12.5 9 12.5-9" />
    </svg>
  );
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3 7.5 2.5 2.5L11 4.5" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="10" cy="7" r="3.5" />
      <path d="M3.5 18c0-3.6 2.9-5.8 6.5-5.8s6.5 2.2 6.5 5.8" />
    </svg>
  );
}

function ChevronDownIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 8 5 5 5-5" />
    </svg>
  );
}

function ChevronIcon({ dir, size = 16 }: { dir: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M16.5 8A6.7 6.7 0 1 0 17 11" />
      <path d="M16.5 3.5V8H12" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <circle cx="10" cy="4.16" r="1.58" />
      <circle cx="10" cy="10" r="1.58" />
      <circle cx="10" cy="15.83" r="1.58" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="4" width="15" height="13" rx="1.5" />
      <path d="M6 2.5v3M14 2.5v3M2.5 8h15" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="8.8" cy="8.8" r="5.6" />
      <path d="m13 13 4 4" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg width={26} height={26} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 15V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v9l-4 5H7l-4-5Z" />
      <path d="M3 15h6l2 3h4l2-3h6" />
    </svg>
  );
}

function readChip() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#8cc89f" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3 7.5 2.5 2.5L11 4.5" />
    </svg>
  );
}

/** «امروز، ۱۰:۴۲» / «دیروز، ۱۸:۴۶» / «۱۴۰۵/۰۹/۰۹» */
function faDayTime(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T"));
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const time = faTime(iso);
  if (d.getTime() >= startOfToday) return `امروز، ${time}`;
  if (d.getTime() >= startOfToday - 24 * 60 * 60 * 1000) return `دیروز، ${time}`;
  return faDateNumeric(iso);
}

const control = "flex h-11 items-center gap-2 rounded-[8px] border border-[#262626] bg-[#171717] text-white transition-colors hover:border-[#52525b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold";
const iconControl = "grid h-11 w-[42px] shrink-0 place-items-center rounded-[8px] border border-[#262626] bg-[#171717] text-white transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold";
const gridCols = "grid grid-cols-[144px_184px_126px_minmax(0,1fr)_118px_108px_90px] gap-2";

export default function AdminMessages() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("all");
  const [range, setRange] = useState<RangeFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);
  const [openId, setOpenId] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dotsOpen, setDotsOpen] = useState(false);
  const dotsRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await apiGet<Data>("/api/admin/messages?limit=200"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در بارگذاری پیام‌ها");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dotsOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (dotsRef.current && !dotsRef.current.contains(e.target as Node)) setDotsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDotsOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [dotsOpen]);

  const messages = useMemo(() => data?.contact ?? [], [data]);
  const stats = useMemo(
    () => data?.stats ?? {
      total: messages.length,
      unread: messages.filter((m) => !m.is_read).length,
      read: messages.filter((m) => m.is_read).length,
    },
    [data, messages]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    return messages.filter((m) => {
      if (status === "unread" && m.is_read) return false;
      if (status === "read" && !m.is_read) return false;
      if (subjectFilter === "with" && !m.subject?.trim()) return false;
      if (subjectFilter === "without" && m.subject?.trim()) return false;
      if (range !== "all") {
        const days = range === "today" ? 1 : range === "7" ? 7 : 30;
        if (now - new Date(m.created_at).getTime() > days * 24 * 60 * 60 * 1000) return false;
      }
      if (q && ![m.name, m.email, m.subject ?? "", m.message].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [messages, query, status, subjectFilter, range]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const activeMessage = openId === null ? null : messages.find((m) => m.id === openId) ?? null;
  const activeIndex = activeMessage ? visible.findIndex((m) => m.id === activeMessage.id) : -1;

  async function setRead(id: number, isRead: boolean) {
    setBusy(`r${id}`);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read: isRead }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "خطا در به‌روزرسانی وضعیت پیام");
      setData((d) => {
        if (!d) return d;
        const contact = d.contact.map((m) => (m.id === id ? { ...m, is_read: isRead ? 1 : 0 } : m));
        const unread = d.stats ? d.stats.unread + (isRead ? -1 : 1) : contact.filter((m) => !m.is_read).length;
        return {
          ...d,
          contact,
          stats: { total: d.stats?.total ?? contact.length, unread, read: (d.stats?.total ?? contact.length) - unread },
        };
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در به‌روزرسانی وضعیت پیام");
    } finally {
      setBusy(null);
    }
  }

  function openMessage(m: ContactMessage) {
    setOpenId(m.id);
    if (!m.is_read) void setRead(m.id, true);
  }

  async function markAllRead() {
    setDotsOpen(false);
    if (!confirm("همه پیام‌ها به عنوان خوانده‌شده علامت‌گذاری شوند؟")) return;
    setBusy("all");
    try {
      await apiPost("/api/admin/messages/read");
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در به‌روزرسانی پیام‌ها");
    } finally {
      setBusy(null);
    }
  }

  async function removeMessage(m: ContactMessage) {
    if (!confirm("این پیام برای همیشه حذف شود؟")) return;
    setBusy(`d${m.id}`);
    try {
      await apiDelete(`/api/admin/messages/${m.id}`);
      setData((d) => {
        if (!d) return d;
        const contact = d.contact.filter((x) => x.id !== m.id);
        const unread = (d.stats?.unread ?? contact.filter((x) => !x.is_read).length) - (m.is_read ? 0 : 1);
        return {
          ...d,
          contact,
          stats: { total: (d.stats?.total ?? contact.length + 1) - 1, unread, read: (d.stats?.total ?? contact.length + 1) - 1 - unread },
        };
      });
      if (openId === m.id) setOpenId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در حذف پیام");
    } finally {
      setBusy(null);
    }
  }

  if (!data) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-[14px] text-[#a1a1aa]">
        {error ?? "در حال بارگذاری پیام‌ها…"}
      </div>
    );
  }

  const statCards = [
    {
      label: "کل پیام‌ها",
      value: stats.total,
      tile: "#25282b",
      icon: <span className="text-[#91a3b3]"><InboxIcon /></span>,
    },
    {
      label: "خوانده‌نشده",
      value: stats.unread,
      tile: "#3b301b",
      icon: <span className="text-admin-gold"><MailIcon size={26} /></span>,
      active: true,
    },
    {
      label: "خوانده‌شده",
      value: stats.read,
      tile: "#223029",
      icon: <span className="text-[#87bd98]">{readChip()}</span>,
    },
  ];

  const statusPill = (m: ContactMessage) =>
    m.is_read ? (
      <span className="inline-flex h-[30px] items-center gap-1 rounded-[15px] bg-[#25282b] px-2 text-[12px] leading-4 text-white">
        <span className="text-[#8cc89f]">{readChip()}</span>
        خوانده‌شده
      </span>
    ) : (
      <span className="inline-flex h-[30px] items-center gap-1 rounded-[15px] bg-[#302719] px-2 text-[12px] leading-4 text-admin-gold">
        <span className="h-[7px] w-[7px] rounded-full bg-admin-gold" aria-hidden />
        خوانده‌نشده
      </span>
    );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex min-h-[66px] flex-col items-start gap-1">
        <div className="flex items-center gap-3">
          <span className="text-admin-gold"><MailIcon size={30} /></span>
          <h1 className="text-[30px] leading-[38px] font-semibold text-white">پیام‌های تماس</h1>
        </div>
        <p className="text-[14px] leading-5 text-[#a1a1aa]">مدیریت پیام‌های دریافتی از وب‌سایت</p>
      </header>

      <section aria-label="آمار پیام‌ها" className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {statCards.map((c) => (
          <div
            key={c.label}
            className={`flex h-[84px] items-center gap-3 rounded-[12px] border bg-[#171717] px-3 py-2 ${
              c.active ? "border-admin-gold" : "border-[#262626]"
            }`}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px]" style={{ backgroundColor: c.tile }}>
              {c.icon}
            </span>
            <div className="flex flex-1 flex-col items-start gap-1">
              <span className="text-[36px] leading-[44px] font-semibold text-white">{faNum(c.value)}</span>
              <span className="text-[14px] leading-5 text-[#a1a1aa]">{c.label}</span>
            </div>
          </div>
        ))}
      </section>

      <section aria-label="فیلترهای پیام‌ها" className="flex flex-wrap items-center gap-3">
        <label className={`${control} min-w-[240px] flex-1 justify-between gap-2 px-3`}>
          <span className="shrink-0 text-white"><SearchIcon /></span>
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="جست‌وجو در نام، ایمیل یا موضوع…"
            aria-label="جست‌وجو در پیام‌ها"
            className="w-full bg-transparent text-right text-[12px] leading-4 text-white placeholder:text-[#a1a1aa] focus:outline-none"
          />
        </label>

        <label className={`${control} relative w-[172px] cursor-pointer justify-end px-3`}>
          <span className="text-white"><CalendarIcon /></span>
          <span className="text-[14px] leading-5 text-[#a1a1aa]">
            {range === "all" ? "بازه زمانی" : range === "today" ? "امروز" : range === "7" ? "۷ روز اخیر" : "۳۰ روز اخیر"}
          </span>
          <select
            aria-label="بازه زمانی"
            value={range}
            onChange={(e) => { setRange(e.target.value as RangeFilter); setPage(1); }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            <option value="all">بازه زمانی</option>
            <option value="today">امروز</option>
            <option value="7">۷ روز اخیر</option>
            <option value="30">۳۰ روز اخیر</option>
          </select>
        </label>

        <label className={`${control} relative w-[166px] cursor-pointer px-3`}>
          <span className="text-[14px] leading-5 text-white">
            {status === "all" ? "همه وضعیت‌ها" : status === "unread" ? "خوانده‌نشده" : "خوانده‌شده"}
          </span>
          <span className="flex-1" />
          <span className="text-[#a1a1aa]"><ChevronDownIcon /></span>
          <select
            aria-label="فیلتر وضعیت"
            value={status}
            onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1); }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="unread">خوانده‌نشده</option>
            <option value="read">خوانده‌شده</option>
          </select>
        </label>

        <label className={`${control} relative w-[158px] cursor-pointer px-3`}>
          <span className="text-[14px] leading-5 text-white">
            {subjectFilter === "all" ? "همه پیام‌ها" : subjectFilter === "with" ? "دارای موضوع" : "بدون موضوع"}
          </span>
          <span className="flex-1" />
          <span className="text-[#a1a1aa]"><ChevronDownIcon /></span>
          <select
            aria-label="فیلتر موضوع"
            value={subjectFilter}
            onChange={(e) => { setSubjectFilter(e.target.value as SubjectFilter); setPage(1); }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            <option value="all">همه پیام‌ها</option>
            <option value="with">دارای موضوع</option>
            <option value="without">بدون موضوع</option>
          </select>
        </label>

        <div ref={dotsRef} className="relative">
          <button
            type="button"
            onClick={() => setDotsOpen((o) => !o)}
            aria-label="گزینه‌های بیشتر"
            aria-expanded={dotsOpen}
            className={iconControl}
          >
            <DotsIcon />
          </button>
          {dotsOpen && (
            <div className="absolute start-0 top-[52px] z-30 w-[240px] rounded-lg border border-[#262626] bg-[#171717] p-1 shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
              <button
                type="button"
                onClick={() => void markAllRead()}
                disabled={busy === "all"}
                className="w-full rounded-md px-3 py-2.5 text-right text-[14px] text-white transition-colors hover:bg-[#262626] disabled:opacity-40"
              >
                علامت‌گذاری همه به عنوان خوانده‌شده
              </button>
            </div>
          )}
        </div>

        <button type="button" onClick={() => void load()} aria-label="تازه‌سازی" title="تازه‌سازی" className={iconControl}>
          <RefreshIcon />
        </button>
      </section>

      <section aria-label="فهرست پیام‌های تماس" className="overflow-hidden rounded-[12px] border border-[#262626] bg-[#0a0a0a]">
        <div className="hidden overflow-x-auto md:block">
          <div className="min-w-[1118px]">
            <div className={`${gridCols} h-12 items-center bg-[#171717] px-3 text-[14px] leading-5 text-white`}>
              <span className="text-center">فرستنده</span>
              <span className="text-center">ایمیل</span>
              <span className="text-center">موضوع</span>
              <span className="text-right">پیش‌نمایش پیام</span>
              <span className="text-center">تاریخ دریافت</span>
              <span className="text-center">وضعیت</span>
              <span className="text-center">عملیات</span>
            </div>

            {visible.length === 0 ? (
              <p className="py-12 text-center text-[14px] text-[#a1a1aa]">پیامی یافت نشد.</p>
            ) : (
              visible.map((m) => (
                <div key={m.id} className={`${gridCols} h-[63px] items-center border-t border-[#262626] px-3`}>
                  <div className="flex min-w-0 items-center gap-2">
                    {!m.is_read ? <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-admin-gold" aria-label="خوانده‌نشده" /> : <span className="h-[7px] w-[7px] shrink-0" aria-hidden />}
                    <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#292929] text-white" aria-hidden>
                      <UserIcon />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-right text-[14px] leading-5 text-white">{m.name}</span>
                  </div>
                  <span dir="ltr" className="truncate text-left text-[12px] leading-4 text-[#a1a1aa]">{m.email}</span>
                  <span className="truncate text-right text-[14px] leading-5 text-white">{m.subject || "—"}</span>
                  <span className="line-clamp-2 px-1.5 text-right text-[12px] leading-4 text-[#a1a1aa]">{m.message}</span>
                  <span className="text-center text-[12px] leading-4 text-white">{faDayTime(m.created_at)}</span>
                  <span className="flex justify-center">{statusPill(m)}</span>
                  <span className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => openMessage(m)}
                      aria-label={`مشاهده پیام ${m.name}`}
                      className="inline-flex h-[34px] w-[86px] items-center justify-center gap-1 rounded-[8px] border border-[#8e7437] bg-[#302719] px-2 text-[12px] leading-4 text-white transition-colors hover:bg-[#3d3220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold"
                    >
                      مشاهده
                      <span className="text-admin-gold"><ChevronIcon dir="left" /></span>
                    </button>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="divide-y divide-[#262626] md:hidden">
          {visible.length === 0 ? (
            <p className="py-12 text-center text-[14px] text-[#a1a1aa]">پیامی یافت نشد.</p>
          ) : (
            visible.map((m) => (
              <div key={m.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#292929] text-white" aria-hidden>
                    <UserIcon />
                  </span>
                  <div className="min-w-0 flex-1 text-right">
                    <p className="flex items-center justify-end gap-2 truncate text-[14px] text-white">
                      {!m.is_read && <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-admin-gold" aria-label="خوانده‌نشده" />}
                      {m.name}
                    </p>
                    <p dir="ltr" className="truncate text-[12px] text-[#a1a1aa]">{m.email}</p>
                  </div>
                </div>
                <p className="text-right text-[14px] text-white">{m.subject || "—"}</p>
                <p className="line-clamp-2 text-right text-[12px] text-[#a1a1aa]">{m.message}</p>
                <div className="flex items-center gap-2">
                  {statusPill(m)}
                  <span className="text-[12px] text-white">{faDayTime(m.created_at)}</span>
                  <span className="flex-1" />
                  <button
                    type="button"
                    onClick={() => openMessage(m)}
                    aria-label={`مشاهده پیام ${m.name}`}
                    className="inline-flex h-[34px] items-center justify-center gap-1 rounded-lg border border-[#8e7437] bg-[#302719] px-3 text-[12px] text-white"
                  >
                    مشاهده
                    <span className="text-admin-gold"><ChevronIcon dir="left" /></span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <footer className="flex min-h-[65px] flex-wrap items-center gap-2 border-t border-[#262626] px-3 py-2">
          <nav aria-label="صفحه‌بندی" className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              aria-label="صفحه قبلی"
              className="grid h-9 w-8 place-items-center rounded-[8px] border border-[#262626] bg-[#171717] text-white transition-colors hover:bg-[#262626] disabled:opacity-40"
            >
              <ChevronIcon dir="right" />
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1)
              .slice(Math.max(0, Math.min(currentPage - 3, pageCount - 6)), Math.max(0, Math.min(currentPage - 3, pageCount - 6)) + Math.min(6, pageCount))
              .map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === currentPage ? "page" : undefined}
                  aria-label={`صفحه ${faNum(n)}`}
                  className={`grid h-9 w-8 place-items-center rounded-[8px] border text-[12px] leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold ${
                    n === currentPage ? "border-admin-gold bg-admin-gold text-black" : "border-[#262626] bg-[#171717] text-white hover:bg-[#262626]"
                  }`}
                >
                  {faNum(n)}
                </button>
              ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage >= pageCount}
              aria-label="صفحه بعدی"
              className="grid h-9 w-8 place-items-center rounded-[8px] border border-[#262626] bg-[#171717] text-white transition-colors hover:bg-[#262626] disabled:opacity-40"
            >
              <ChevronIcon dir="left" />
            </button>
          </nav>
          <span className="flex-1" />
          <span className="text-[12px] leading-4 text-[#a1a1aa]">
            {filtered.length === 0
              ? "نمایش ۰ از مجموع ۰ پیام"
              : `نمایش ${faNum(start + 1)} تا ${faNum(Math.min(start + pageSize, filtered.length))} از مجموع ${faNum(filtered.length)} پیام`}
          </span>
          <span className="flex-1" />
          <span className="text-[12px] leading-4 text-[#a1a1aa]">نمایش در هر صفحه</span>
          <label className={`${control} relative h-9 w-[62px] cursor-pointer justify-center px-2`}>
            <span className="text-[12px] text-white">{faNum(pageSize)}</span>
            <span className="text-[#a1a1aa]"><ChevronDownIcon size={16} /></span>
            <select
              aria-label="تعداد نمایش در هر صفحه"
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              <option value={7}>۷</option>
              <option value={10}>۱۰</option>
              <option value={20}>۲۰</option>
              <option value={50}>۵۰</option>
            </select>
          </label>
        </footer>
      </section>

      {error && <p className="text-[14px] text-[#f0a5a5]">{error}</p>}

      {activeMessage && (
        <MessageDetailDrawer
          message={activeMessage}
          position={activeIndex >= 0 ? activeIndex + 1 : 1}
          total={visible.length}
          busy={busy !== null}
          onClose={() => setOpenId(null)}
          onPrev={() => {
            const prev = visible[activeIndex - 1];
            if (prev) openMessage(prev);
          }}
          onNext={() => {
            const next = visible[activeIndex + 1];
            if (next) openMessage(next);
          }}
          onToggleRead={(m) => void setRead(m.id, !m.is_read)}
          onDelete={(m) => void removeMessage(m)}
        />
      )}
    </div>
  );
}
