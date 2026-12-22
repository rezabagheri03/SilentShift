"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/admin/LogoutButton";
import { ChevronDownIcon } from "@/components/ui/Icons";
import {
  ArrowLeftIcon,
  BellIcon,
  DotsIcon,
  FileIcon,
  FolderIcon,
  GearIcon,
  GridIcon,
  HeadphonesIcon,
  LogoutIcon,
  MailIcon,
  UserIcon,
} from "@/components/admin/icons";

type NavItem = { href: string; label: string; icon: React.ReactNode; badge?: number };

const CONTENT_LINKS: NavItem[] = [
  { href: "/admin/articles", label: "مقالات", icon: <FileIcon size={24} /> },
  { href: "/admin/podcasts", label: "پادکست‌ها", icon: <HeadphonesIcon size={24} /> },
  { href: "/admin/categories", label: "دسته‌ها", icon: <FolderIcon size={24} /> },
  { href: "/admin/tags", label: "تگ‌ها", icon: <FileIcon size={24} /> },
  { href: "/admin/faqs", label: "پرسش‌های متداول", icon: <FileIcon size={24} /> },
  { href: "/admin/content", label: "محتوای صفحات", icon: <FileIcon size={24} /> },
];

const TITLES: Record<string, string> = {
  "/admin": "داشبورد",
  "/admin/articles": "مقالات",
  "/admin/articles/new": "ایجاد مقاله",
  "/admin/podcasts": "پادکست‌ها",
  "/admin/podcasts/new": "ایجاد پادکست",
  "/admin/categories": "دسته‌ها",
  "/admin/tags": "تگ‌ها",
  "/admin/faqs": "پرسش‌های متداول",
  "/admin/messages": "پیام‌های تماس",
  "/admin/content": "محتوای صفحات",
  "/admin/settings": "تنظیمات حساب",
};

function crumbFor(pathname: string): string[] {
  if (TITLES[pathname]) return [TITLES[pathname]];
  if (/^\/admin\/articles\/\d+$/.test(pathname)) return ["ویرایش مقاله"];
  if (/^\/admin\/podcasts\/\d+$/.test(pathname)) return ["ویرایش پادکست"];
  const parent = pathname.split("/").slice(0, 3).join("/");
  return [TITLES[parent] ?? "پنل مدیریت"];
}

type Notification = {
  id: number;
  name: string;
  subject: string | null;
  message: string;
  created_at: string;
  is_read: number;
};

function faTime(iso: string): string {
  return new Date(iso.replace(" ", "T")).toLocaleString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function faDate(iso: string): string {
  return new Date(iso.replace(" ", "T")).toLocaleDateString("fa-IR", {
    day: "numeric",
    month: "long",
  });
}

/** ISO → «امروز، ۱۰:۴۲» / «دیروز، ۱۸:۴۶» / «۸ آذر، ۱۲:۱۰» */
function faDayTime(iso: string): string {
  const d = new Date(iso.replace(" ", "T"));
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const label =
    d.getTime() >= startOfToday
      ? "امروز"
      : d.getTime() >= startOfToday - 24 * 60 * 60 * 1000
        ? "دیروز"
        : faDate(iso);
  return `${label}، ${faTime(iso)}`;
}

/** Local copies (icons.tsx is shared) */
function XIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function CheckIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.5 2.5L16 9.5" />
    </svg>
  );
}

function ExternalLinkIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 5h7v7M19 5l-8 8M17 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h4" />
    </svg>
  );
}

function Notifications({ onUnread }: { onUnread?: (n: number) => void }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ messages: Notification[]; unread: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/admin/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j?.data) return;
        setData(j.data);
        onUnread?.(j.data.unread ?? 0);
      })
      .catch(() => {});
  }, [open, onUnread]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const unread = data?.unread ?? 0;
  const items = data?.messages.slice(0, 3) ?? [];

  return (
    <div ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="اعلان‌ها"
        className="flex items-center gap-1 text-admin-gold transition-colors hover:text-admin-goldHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold rounded-full"
      >
        {unread > 0 && (
          <span className="grid h-[25px] min-w-[25px] place-items-center rounded-full bg-admin-gold px-1 text-[12px] leading-4 text-black">
            {unread.toLocaleString("fa-IR")}
          </span>
        )}
        <BellIcon size={24} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="اعلان‌ها"
          className="absolute left-5 top-[74px] z-50 flex w-[380px] max-w-[calc(100vw-2.5rem)] flex-col gap-3 rounded-[12px] border border-admin-line bg-admin-card p-4 shadow-[0_8px_24px_rgba(0,0,0,0.32)] sm:left-8"
        >
          {/* Header: bell, title, unread chip, close */}
          <div className="flex h-9 items-center gap-2">
            <span className="text-admin-gold">
              <BellIcon size={24} />
            </span>
            <h2 className="text-[18px] leading-6 font-medium text-white">اعلان‌ها</h2>
            <span
              className={`grid h-6 min-w-6 place-items-center rounded-full px-1 text-[12px] leading-4 ${
                unread > 0 ? "bg-[#302719] text-admin-gold" : "bg-[#242424] text-text-secondary"
              }`}
            >
              {unread.toLocaleString("fa-IR")}
            </span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] border border-admin-line bg-admin-card text-text-secondary transition-colors hover:text-white"
            >
              <XIcon size={18} />
            </button>
          </div>

          <div className="h-px bg-admin-line" />

          {items.length === 0 ? (
            <div className="flex h-[168px] flex-col items-center justify-center gap-2">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#252525] text-text-secondary">
                <CheckIcon size={24} />
              </span>
              <p className="text-[14px] leading-5 text-white">پیام خوانده‌نشده‌ای ندارید</p>
              <p className="text-[12px] leading-4 text-text-secondary">
                همه پیام‌های جدید را مشاهده کرده‌اید.
              </p>
            </div>
          ) : (
            <div className="max-h-[326px] overflow-y-auto">
              {items.map((m) => (
                <Link
                  key={m.id}
                  href="/admin/messages"
                  onClick={() => setOpen(false)}
                  dir="ltr"
                  className="flex h-[109px] items-start gap-2 border-b border-admin-line px-2 py-3 transition-colors last:border-b-0 hover:bg-[#1f1f1f]"
                >
                  {m.is_read ? (
                    <span className="mt-[7px] h-2 w-2 shrink-0" aria-hidden />
                  ) : (
                    <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-admin-gold" aria-hidden />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-1 px-1 text-right">
                    <p className="text-[14px] leading-5 text-white">{m.name}</p>
                    <p className="line-clamp-2 min-h-10 text-[14px] leading-5 text-text-secondary">
                      {m.subject || m.message}
                    </p>
                    <p className="text-[12px] leading-4 text-text-secondary">
                      {faDayTime(m.created_at)}
                    </p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#302719] text-admin-gold">
                    <MailIcon size={24} />
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="h-px bg-admin-line" />

          <Link
            href="/admin/messages"
            onClick={() => setOpen(false)}
            className="flex h-11 items-center justify-center gap-2 rounded-[8px] text-[14px] leading-5 text-admin-gold transition-colors hover:bg-admin-goldSoft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold"
          >
            مشاهده همه پیام‌ها
            <ArrowLeftIcon size={20} />
          </Link>
        </div>
      )}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contentOpen, setContentOpen] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => setUsername(j?.data?.displayName ?? j?.data?.username ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  if (pathname === "/admin/login") return <>{children}</>;

  const crumbs = crumbFor(pathname);
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  const navItem = (item: NavItem, sub = false) => {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex h-[46px] items-center gap-3 rounded-[8px] px-3 text-[16px] leading-6 font-medium transition-colors ${
          sub ? "ms-3" : ""
        } ${active ? "bg-[#3a301b] text-admin-gold" : "text-white hover:bg-admin-cardAlt"}`}
      >
        <span className="shrink-0 text-admin-gold">{item.icon}</span>
        <span className="flex-1 truncate text-right">{item.label}</span>
        {item.badge ? (
          <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-admin-gold px-1 text-[12px] leading-4 font-normal text-black">
            {item.badge.toLocaleString("fa-IR")}
          </span>
        ) : null}
      </Link>
    );
  };

  const sidebar = (
    <div className="flex h-full w-full flex-col gap-6 px-4 pt-4 pb-4">
      <Link
        href="/admin"
        className="flex h-[74px] shrink-0 flex-col items-start justify-start gap-1 pt-2 pb-3 text-right"
      >
        <span className="text-[20px] leading-7 font-medium text-admin-gold">SILENT SHIFT</span>
        <span className="text-[14px] leading-5 text-text-secondary">پنل مدیریت</span>
      </Link>

      <nav className="flex flex-col gap-1" aria-label="ناوبری پنل مدیریت">
        {navItem({ href: "/admin", label: "داشبورد", icon: <GridIcon size={24} /> })}

        <button
          type="button"
          onClick={() => setContentOpen((o) => !o)}
          aria-expanded={contentOpen}
          className="flex h-[46px] items-center gap-3 rounded-[8px] px-3 text-[16px] leading-6 font-medium text-white transition-colors hover:bg-admin-cardAlt"
        >
          <span className="shrink-0 text-admin-gold">
            <FolderIcon size={24} />
          </span>
          <span className="flex-1 truncate text-right">مدیریت محتوا</span>
          <ChevronDownIcon
            size={24}
            className={`shrink-0 text-admin-gold transition-transform ${contentOpen ? "" : "-rotate-90"}`}
          />
        </button>

        {contentOpen && <div className="flex flex-col gap-1">{CONTENT_LINKS.map((l) => navItem(l, true))}</div>}

        {navItem({ href: "/admin/messages", label: "پیام‌های تماس", icon: <MailIcon size={24} />, badge: unread })}
      </nav>

      <div className="flex-1" />

      <div className="h-px bg-admin-line" />

      <div className="flex flex-col gap-1">
        <Link
          href="/admin/settings"
          aria-current={pathname === "/admin/settings" ? "page" : undefined}
          className={`flex h-[46px] items-center gap-3 rounded-[8px] px-3 text-[16px] leading-6 font-medium transition-colors ${
            pathname === "/admin/settings"
              ? "bg-[#3a301b] text-admin-gold"
              : "text-white hover:bg-admin-cardAlt"
          }`}
        >
          <span className="shrink-0 text-admin-gold">
            <GearIcon size={24} />
          </span>
          <span className="flex-1 truncate text-right">تنظیمات حساب</span>
        </Link>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[46px] items-center gap-3 rounded-[8px] px-3 text-[16px] leading-6 font-medium text-white transition-colors hover:bg-admin-cardAlt"
        >
          <span className="shrink-0 text-admin-gold">
            <ExternalLinkIcon size={24} />
          </span>
          <span className="flex-1 truncate text-right">مشاهده وب‌سایت</span>
        </Link>
      </div>

      <div className="h-px bg-admin-line" />

      <div className="flex h-[61px] shrink-0 items-center gap-3 pt-1 pb-2">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#272727] text-admin-gold">
          <UserIcon size={24} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
          <p className="h-[25px] truncate text-[16px] leading-6 font-medium text-white">
            {username ?? "مدیر سایت"}
          </p>
          <p className="h-5 text-[12px] leading-4 text-text-secondary">مدیر سایت</p>
        </div>
        <LogoutButton
          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-admin-gold transition-colors hover:text-white"
          label={<LogoutIcon size={24} />}
        />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 bg-admin-card lg:flex">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-[256px] overflow-y-auto border-l border-admin-line bg-admin-card">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative flex h-[72px] shrink-0 items-center gap-2 bg-admin-card px-5 sm:px-8">
          <nav aria-label="مسیر" className="me-auto flex items-center gap-2">
            <span className="text-[16px] leading-6 font-medium text-white">
              {crumbs[crumbs.length - 1]}
            </span>
            <span className="text-[14px] leading-5 text-text-secondary">/</span>
            <span className="text-[14px] leading-5 text-text-secondary">پنل مدیریت</span>
          </nav>

          <Notifications onUnread={setUnread} />

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-lg text-white hover:bg-admin-cardAlt lg:hidden"
            aria-label="باز کردن منو"
          >
            <DotsIcon size={20} />
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
