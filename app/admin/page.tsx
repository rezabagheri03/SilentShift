import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PlusIcon, ClockIcon } from "@/components/ui/Icons";
import { faNum, faDateTime } from "@/lib/admin-format";
import {
  ArrowLeftIcon,
  CalendarIcon,
  FileIcon,
  HeadphonesIcon,
  MailIcon,
  PencilIcon,
  PulseIcon,
  UserIcon,
} from "@/components/admin/icons";

export const dynamic = "force-dynamic";

const fa = faNum;

/** «امروز، ۱۰:۳۰» / «دیروز، ۱۸:۴۵» / «۸ آذر، ۱۲:۱۰» */
function faDayTime(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T"));
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const time = d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  if (d.getTime() >= startOfToday) return `امروز، ${time}`;
  if (d.getTime() >= startOfYesterday) return `دیروز، ${time}`;
  return `${d.toLocaleDateString("fa-IR", { day: "numeric", month: "long" })}، ${time}`;
}

type Activity = {
  kind: "article" | "podcast";
  id: number;
  title: string;
  status: string;
  updated_at: string;
};

export default async function AdminDashboard() {
  const session = await getSession();

  const counts = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM articles WHERE status = 'published') AS articles,
         (SELECT COUNT(*) FROM podcasts) AS podcasts,
         (SELECT COUNT(*) FROM contact_messages) AS messages`
    )
    .get() as { articles: number; podcasts: number; messages: number };

  const admin = db
    .prepare("SELECT username, first_name, last_login_at FROM admins WHERE id = ?")
    .get(session?.uid ?? 0) as
    | { username: string; first_name: string | null; last_login_at: string | null }
    | undefined;

  const messages = db
    .prepare(
      "SELECT id, name, subject, message, created_at, is_read FROM contact_messages ORDER BY created_at DESC LIMIT 3"
    )
    .all() as { id: number; name: string; subject: string | null; message: string; created_at: string; is_read: number }[];

  const activity = [
    ...(db
      .prepare("SELECT id, title, status, updated_at FROM articles ORDER BY updated_at DESC LIMIT 5")
      .all() as Omit<Activity, "kind">[]).map((a) => ({ ...a, kind: "article" as const })),
    ...(db
      .prepare("SELECT id, title, updated_at FROM podcasts ORDER BY updated_at DESC LIMIT 5")
      .all() as { id: number; title: string; updated_at: string }[]).map((p) => ({
        ...p,
        kind: "podcast" as const,
        status: "published",
      })),
  ]
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
    .slice(0, 5);

  const statCards = [
    {
      label: "مقالات منتشرشده",
      value: counts.articles,
      href: "/admin/articles",
      icon: <FileIcon size={24} />,
    },
    {
      label: "پادکست‌های منتشرشده",
      value: counts.podcasts,
      href: "/admin/podcasts",
      icon: <HeadphonesIcon size={24} />,
    },
    {
      label: "کل پیام‌های دریافتی",
      value: counts.messages,
      href: "/admin/messages",
      icon: <MailIcon size={24} />,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      {/* Welcome */}
      <section className="flex flex-col gap-2">
        <h1 className="h-[42px] text-[30px] leading-[38px] font-semibold text-white">
          سلام {admin?.first_name ?? admin?.username ?? "مدیر"}، خوش آمدی.
        </h1>
        <p className="h-[25px] text-[16px] leading-6 font-medium text-text-secondary">
          نمای کلی وضعیت وب‌سایت
        </p>
        {admin?.last_login_at && (
          <div>
            <p className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-admin-gold bg-[#242014] px-3 text-[14px] leading-5 text-admin-gold">
              <ClockIcon size={24} />
              آخرین ورود: {faDateTime(admin.last_login_at)}
            </p>
          </div>
        )}
      </section>

      {/* Stat cards
          shortcut: fixed 116px card height, the design only defines the 1440 frame */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="flex h-[116px] items-center gap-4 rounded-[12px] border border-admin-line bg-admin-card p-5 transition-colors hover:border-admin-gold/60"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-admin-goldSoft text-admin-gold">
              {c.icon}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2 text-right">
              <p className="truncate text-[16px] leading-7 text-white">{c.label}</p>
              <p className="text-[36px] leading-[44px] font-semibold text-white tabular-nums">
                {fa(c.value)}
              </p>
            </div>
          </Link>
        ))}
      </section>

      {/* Quick actions */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Link
          href="/admin/articles/new"
          className="flex h-[52px] items-center justify-center gap-2 rounded-[10px] bg-admin-gold text-[16px] leading-6 font-medium text-[#0a0a0a] transition-colors hover:bg-admin-goldHover"
        >
          <PlusIcon size={24} />
          ایجاد مقاله
        </Link>
        <Link
          href="/admin/podcasts"
          className="flex h-[52px] items-center justify-center gap-2 rounded-[10px] border border-admin-gold bg-[#0a0a0a] text-[16px] leading-6 font-medium text-admin-gold transition-colors hover:bg-admin-goldSoft"
        >
          <PlusIcon size={24} />
          ایجاد پادکست
        </Link>
      </section>

      {/* Recent information */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Recent messages */}
        <div className="flex h-[412px] flex-col overflow-hidden rounded-[12px] border border-admin-line bg-admin-card p-5">
          <header className="flex h-7 shrink-0 items-center gap-3">
            <span className="shrink-0 text-admin-gold">
              <MailIcon size={24} />
            </span>
            <h2 className="text-[20px] leading-7 font-medium text-white">آخرین پیام‌ها</h2>
          </header>

          <div className="mt-2 h-px shrink-0 bg-admin-line" />

          {messages.length === 0 ? (
            <p className="mt-2 flex flex-1 items-center justify-center text-[14px] leading-5 text-text-secondary">
              پیامی دریافت نشده است.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {messages.map((m) => (
                <li key={m.id} className="flex h-[73px] items-center gap-2 border-b border-admin-line">
                  {!m.is_read && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-admin-gold" aria-hidden />
                  )}
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#272727] text-admin-gold">
                    <UserIcon size={24} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
                    <p className="truncate text-[16px] leading-6 font-medium text-white">{m.name}</p>
                    <p className="truncate text-[12px] leading-4 text-text-secondary">
                      {m.subject || m.message}
                    </p>
                  </div>
                  <div className="flex w-[77px] shrink-0 flex-col items-start gap-2">
                    <span className="text-[12px] leading-4 text-text-secondary">
                      {faDayTime(m.created_at)}
                    </span>
                    <span className="inline-flex h-6 items-center rounded-full bg-admin-goldSoft px-2 text-[12px] leading-4 text-admin-gold">
                      {m.is_read ? "خوانده‌شده" : "خوانده‌نشده"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/admin/messages"
            className="mt-auto flex h-8 shrink-0 items-center gap-2 pt-2 text-[14px] leading-5 text-admin-gold transition-colors hover:text-admin-goldHover"
          >
            مشاهده همه پیام‌ها
            <ArrowLeftIcon size={24} />
          </Link>
        </div>

        {/* Recent activity */}
        <div className="flex h-[412px] flex-col overflow-hidden rounded-[12px] border border-admin-line bg-admin-card p-5">
          <header className="flex h-[100px] shrink-0 items-center gap-3">
            <span className="shrink-0 text-admin-gold">
              <PulseIcon size={24} />
            </span>
            <h2 className="text-[20px] leading-7 font-medium text-white">آخرین فعالیت‌ها</h2>
            <span className="flex-1" />
            <span className="shrink-0 text-[12px] leading-4 text-text-secondary">
              {fa(activity.length)} فعالیت اخیر
            </span>
          </header>

          <div className="mt-2 h-px shrink-0 bg-admin-line" />

          {activity.length === 0 ? (
            <p className="mt-2 flex flex-1 items-center justify-center text-[14px] leading-5 text-text-secondary">
              فعالیتی ثبت نشده است.
            </p>
          ) : (
            <ul className="mt-2 flex flex-1 flex-col gap-2 overflow-hidden">
              {activity.map((a) => {
                const href = a.kind === "article" ? `/admin/articles/${a.id}` : `/admin/podcasts/${a.id}`;
                const label = a.kind === "article" ? "مقاله" : "پادکست";
                const verb =
                  a.kind === "podcast"
                    ? "به‌روزرسانی شد"
                    : a.status === "published"
                      ? "منتشر شد"
                      : a.status === "scheduled"
                        ? "زمان‌بندی انتشار"
                        : "پیش‌نویس ذخیره شد";
                const icon =
                  a.kind === "podcast" ? (
                    <HeadphonesIcon size={24} />
                  ) : a.status === "published" ? (
                    <FileIcon size={24} />
                  ) : a.status === "scheduled" ? (
                    <CalendarIcon size={24} />
                  ) : (
                    <PencilIcon size={24} />
                  );
                return (
                  <li
                    key={`${a.kind}-${a.id}`}
                    className="flex h-[61px] shrink-0 items-center gap-3 border-b border-admin-line"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-[#242424] text-admin-gold">
                      {icon}
                    </span>
                    <Link href={href} className="flex min-w-0 flex-1 flex-col gap-1 text-right">
                      <p className="truncate text-[16px] leading-6 font-medium text-white">
                        {label} {verb}
                      </p>
                      <p className="truncate text-[12px] leading-4 text-text-secondary">{a.title}</p>
                    </Link>
                    <span className="shrink-0 text-[12px] leading-4 text-text-secondary">
                      {faDayTime(a.updated_at)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
