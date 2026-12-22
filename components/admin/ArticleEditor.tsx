"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api-client";
import type { Article, ArticleStatus, Category, Tag } from "@/lib/types";
import { ClockIcon, ExternalLinkIcon } from "@/components/ui/Icons";
import {
  CalendarIcon,
  FileIcon,
  FolderIcon,
  ImageIcon,
  PencilIcon,
  SendIcon,
  TrashIcon,
} from "@/components/admin/icons";
import { isoToDateInput, isoToTimeInput, faNum } from "@/lib/admin-format";

type FullArticle = Article & { tags?: { id: number; name: string; slug: string }[] };

// Input shell: 8px radius, #414141 hairline, 40px tall unless overridden.
const field =
  "block w-full rounded-[8px] bg-admin-card border border-[#414141] px-3 text-[14px] leading-5 text-white placeholder:text-text-secondary outline-none focus:border-admin-gold transition-colors";
const labelRow = "mb-2 flex items-center gap-1 text-[14px] leading-6 text-white";
const card = "rounded-[12px] border border-admin-line bg-admin-card";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 h-12 rounded-[10px] border border-[#525252] bg-admin-card text-[16px] leading-6 font-medium text-white hover:border-admin-gold hover:text-admin-gold transition-colors";
const panelHeading = "flex h-7 items-center gap-2 text-[16px] leading-6 font-medium text-white";
const divider = "h-px border-0 bg-admin-line";

// Native date/time picker glyph is stretched over the field: one click opens the picker.
const nativeIndicator =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-datetime-edit]:text-transparent focus:[&::-webkit-datetime-edit]:text-white";

const STATUS_LABEL: Record<ArticleStatus, string> = {
  published: "منتشرشده",
  scheduled: "زمان‌بندی‌شده",
  draft: "پیش‌نویس",
};

const STATUS_OPTIONS: { value: ArticleStatus; label: string; hint: string }[] = [
  { value: "published", label: "انتشار فوری", hint: "نمایش مقاله پس از تأیید انتشار" },
  { value: "scheduled", label: "زمان‌بندی انتشار", hint: "انتشار در روز و ساعت انتخاب‌شده" },
  { value: "draft", label: "پیش‌نویس", hint: "فقط در پنل مدیریت دیده می‌شود" },
];

function SaveIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M5 4h11l3 3v13H5V4Z" />
      <path d="M8 4v5h7V4M8 20v-6h8v6" />
    </svg>
  );
}

function LayersIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 3 21 8l-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </svg>
  );
}

function TagIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden className={className}>
      <path d="M11 3h7a3 3 0 0 1 3 3v7l-9 8-9-9 8-9Z" />
      <circle cx="16" cy="8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CrossIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden className={className}>
      <path d="M7 7l10 10M17 7 7 17" />
    </svg>
  );
}

function ChevronIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Toolbar({ onInsert }: { onInsert: (before: string, after?: string) => void }) {
  const btn =
    "grid place-items-center w-6 h-6 shrink-0 rounded-[8px] text-white hover:bg-white/10 hover:text-admin-gold transition-colors";
  return (
    <div className="flex items-center gap-2 h-11 shrink-0 border-b border-admin-line bg-[#202020] px-3">
      {/* Static paragraph style chip, presentational only */}
      <div
        aria-hidden
        className="hidden sm:flex items-center justify-between w-[112px] h-[30px] shrink-0 rounded-[6px] border border-[#414141] px-2 text-[12px] leading-4 text-white"
      >
        <span>متن معمولی</span>
        <ChevronIcon size={16} className="text-text-secondary" />
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2 overflow-x-auto">
        <button type="button" className={`${btn} font-medium`} onClick={() => onInsert("## ")} title="عنوان" aria-label="عنوان">
          H
        </button>
        <button type="button" className={`${btn} font-bold`} onClick={() => onInsert("**", "**")} title="پررنگ" aria-label="پررنگ">
          B
        </button>
        <button type="button" className={`${btn} italic`} onClick={() => onInsert("*", "*")} title="مورب" aria-label="مورب">
          I
        </button>
        <button type="button" className={btn} onClick={() => onInsert("- ")} title="لیست" aria-label="لیست">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden>
            <path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => onInsert("1. ")} title="لیست شماره‌دار" aria-label="لیست شماره‌دار">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden>
            <path d="M9 7h11M9 12h11M9 17h11M4 5.5h1v4M3.5 15.5c0-1 1.5-1.2 1.5-.2 0 .8-1.5 1.4-1.5 2.2h1.6" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => onInsert("> ")} title="نقل‌قول" aria-label="نقل‌قول">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 13c0-4 2-6 5-6M4 13h4v5H4v-5ZM14 13c0-4 2-6 5-6M14 13h4v5h-4v-5Z" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => onInsert("`", "`")} title="کد" aria-label="کد">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => onInsert("[", "](https://)")} title="پیوند" aria-label="پیوند">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10 13a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 0 0-5.7-5.7L11 6.3" />
            <path d="M14 11a4 4 0 0 0-5.7 0L6 13.3a4 4 0 0 0 5.7 5.7l1.3-1.3" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => onInsert("![](", ")")} title="تصویر" aria-label="تصویر">
          <ImageIcon size={18} />
        </button>
      </div>
    </div>
  );
}

export function ArticleEditor({ initial }: { initial?: FullArticle }) {
  const router = useRouter();
  const isEdit = !!initial;
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagQuery, setTagQuery] = useState("");
  const [tagOpen, setTagOpen] = useState(false);
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    excerpt: initial?.excerpt ?? "",
    body: initial?.body ?? "",
    cover_url: initial?.cover_url ?? "",
    author: initial?.author ?? "",
    category_id: initial?.category_id ?? null,
    tag_ids: (initial?.tags ?? []).map((t) => t.id),
  });
  const [status, setStatus] = useState<ArticleStatus>((initial?.status as ArticleStatus) ?? "published");
  const [date, setDate] = useState(() => {
    if (initial?.published_at) return isoToDateInput(initial.published_at);
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  });
  const [time, setTime] = useState(() => {
    if (initial?.published_at) return isoToTimeInput(initial.published_at);
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<"date" | "time" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiGet<Category[]>("/api/categories").then(setCategories).catch(() => {});
    apiGet<Tag[]>("/api/tags").then(setTags).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.author) {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((j) => j?.data?.username && setForm((f) => (f.author ? f : { ...f, author: j.data.username })))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insert = (before: string, after = "") => {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = form.body;
    const next = text.slice(0, start) + before + text.slice(start, end) + after + text.slice(end);
    setForm({ ...form, body: next });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, end + before.length);
    });
  };

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "cover");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا در آپلود");
      setForm((f) => ({ ...f, cover_url: json.data.url }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در آپلود");
    } finally {
      setUploading(false);
    }
  };

  const save = async (overrideStatus?: ArticleStatus) => {
    const nextStatus = overrideStatus ?? status;
    if (!form.title.trim()) {
      setError("عنوان مقاله الزامی است.");
      return;
    }
    if (form.body.trim().length < 10) {
      setError("متن مقاله باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);

    const published_at =
      nextStatus === "draft"
        ? undefined
        : date && time
          ? new Date(`${date}T${time}:00`).toISOString()
          : undefined;

    const payload = {
      ...(isEdit ? {} : { slug: "" }),
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      body: form.body,
      cover_url: form.cover_url,
      author: form.author || null,
      category_id: form.category_id,
      read_time_minutes: null,
      tag_ids: form.tag_ids,
      status: nextStatus,
      ...(published_at ? { published_at } : {}),
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/articles/${initial!.id}` : "/api/admin/articles",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا در ذخیره");
      setStatus(nextStatus);
      setSaved(true);
      if (isEdit) router.refresh();
      else router.push(`/admin/articles/${json.data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  };

  const primaryLabel =
    status === "published"
      ? isEdit
        ? "ذخیره تغییرات"
        : "انتشار مقاله"
      : status === "scheduled"
        ? "زمان‌بندی مقاله"
        : "ذخیره پیش‌نویس";

  const publishedOnSite = isEdit && initial?.status === "published";
  const dateDisabled = status !== "scheduled";

  // Native date/time inputs follow the browser locale (Gregorian, 12h), so the design's
  // Persian value is painted over them while the field is not focused.
  const faDateText = date
    ? new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(`${date}T00:00:00`))
    : "";
  const faTimeText = time
    ? new Date(`2000-01-01T${time}:00`).toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
    : "";

  const selectedTags = tags.filter((t) => form.tag_ids.includes(t.id));
  const tagMatches = tags.filter(
    (t) => !form.tag_ids.includes(t.id) && (!tagQuery.trim() || t.name.includes(tagQuery.trim()))
  );
  const toggleTag = (id: number) =>
    setForm((f) => ({
      ...f,
      tag_ids: f.tag_ids.includes(id) ? f.tag_ids.filter((x) => x !== id) : [...f.tag_ids, id],
    }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="w-full"
    >
      {/* Page heading and actions */}
      <header className="flex flex-col gap-4 lg:min-h-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="text-right">
          <h1 className="flex items-center gap-2 text-[30px] leading-[38px] font-semibold text-white">
            {isEdit ? <PencilIcon size={24} className="text-admin-gold" /> : <FileIcon size={24} className="text-admin-gold" />}
            {isEdit ? "ویرایش مقاله" : "ایجاد مقاله"}
          </h1>
          <p className="mt-1 text-[14px] leading-5 text-text-secondary">
            {publishedOnSite
              ? "ویرایش و به‌روزرسانی مقاله منتشرشده در وب‌سایت"
              : isEdit
                ? "ویرایش و به‌روزرسانی مقاله در وب‌سایت"
                : "نوشتن و انتشار مقاله جدید در وب‌سایت"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/admin/articles" className={`${btnSecondary} w-[114px]`}>
            <CrossIcon />
            انصراف
          </Link>

          {publishedOnSite ? (
            <Link
              href={`/articles/${initial!.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btnSecondary} w-[222px]`}
            >
              <ExternalLinkIcon size={20} />
              مشاهده در وب‌سایت
            </Link>
          ) : status !== "draft" ? (
            <button
              type="button"
              onClick={() => save("draft")}
              disabled={saving}
              className={`${btnSecondary} w-[190px] disabled:opacity-60`}
            >
              <SaveIcon />
              ذخیره پیش‌نویس
            </button>
          ) : null}

          <button
            type="submit"
            disabled={saving || !form.title.trim() || form.body.trim().length < 10}
            className={`inline-flex items-center justify-center gap-2 h-12 rounded-[10px] border border-transparent bg-admin-gold text-[16px] leading-6 font-medium text-black hover:bg-admin-goldHover disabled:bg-[#303030] disabled:border-[#414141] disabled:text-text-secondary transition-colors ${isEdit ? "w-[190px]" : "w-[174px]"}`}
          >
            {status === "published" && isEdit ? <SaveIcon /> : <SendIcon size={20} />}
            {saving ? "در حال ذخیره…" : primaryLabel}
          </button>
        </div>
      </header>

      {error && (
        <p role="alert" className="mt-5 rounded-[8px] border border-[#4a2626] bg-[#2a1616] px-4 py-3 text-[13px] text-admin-danger">
          {error}
        </p>
      )}
      {saved && !error && (
        <p role="status" className="mt-5 rounded-[8px] border border-admin-ok/30 bg-admin-okBg px-4 py-3 text-[13px] text-admin-ok">
          تغییرات ذخیره شد.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-5 lg:min-h-[737px] lg:grid-cols-[minmax(0,1fr)_352px]">
        {/* Article main fields */}
        <div className={`${card} flex flex-col gap-3 p-5`}>
          <div>
            <div className={labelRow}>
              <span>عنوان مقاله</span>
              <span className="text-admin-danger">*</span>
            </div>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="عنوان مقاله را وارد کنید…"
              className={`${field} h-11`}
              required
            />
          </div>

          <div>
            <div className="mb-1 flex items-center gap-1 text-[14px] leading-6 text-white">
              <span>خلاصه مقاله</span>
            </div>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value.slice(0, 280) })}
              placeholder="خلاصه‌ای کوتاه از محتوای مقاله بنویسید…"
              rows={3}
              className={`${field} h-[68px] py-2 resize-none`}
            />
            <p className="mt-1 text-left text-[12px] leading-[18px] text-text-secondary tabular-nums">
              {faNum(form.excerpt.length)} / {faNum(280)} کاراکتر
            </p>
          </div>

          <div>
            <p className={labelRow}>تصویر شاخص مقاله</p>
            <div className="flex flex-col sm:flex-row-reverse items-stretch gap-4">
              <div className="relative w-full h-[154px] rounded-[10px] overflow-hidden sm:flex-1">
                {form.cover_url ? (
                  <>
                    <Image src={form.cover_url} alt="تصویر شاخص" fill sizes="490px" className="object-cover" />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
                      <label className="w-8 h-8 grid place-items-center rounded-[8px] bg-[#303030] text-white hover:text-admin-gold cursor-pointer transition-colors">
                        <PencilIcon size={18} />
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, cover_url: "" })}
                        aria-label="حذف تصویر"
                        className="w-8 h-8 grid place-items-center rounded-[8px] bg-[#303030] text-white hover:text-admin-danger transition-colors"
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.open(form.cover_url, "_blank", "noopener,noreferrer")}
                      aria-label="نمایش کامل تصویر"
                      className="absolute bottom-2.5 left-2.5 w-8 h-8 grid place-items-center rounded-[8px] bg-[#303030] text-white hover:text-admin-gold transition-colors"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[10px] border border-[#414141] bg-[#242424] text-center">
                    <ImageIcon size={28} className="text-text-secondary" />
                    <span className="text-[14px] leading-5 text-text-secondary">پیش‌نمایش تصویر شاخص</span>
                  </div>
                )}
              </div>

              <label className="flex flex-col items-center justify-center gap-2 w-full sm:w-[200px] shrink-0 h-[154px] rounded-[10px] border border-dashed border-[#656565] bg-admin-card px-3 py-3 text-center cursor-pointer hover:border-admin-gold transition-colors">
                <ImageIcon size={28} className="text-white" />
                <span className="text-[14px] leading-5 text-white">{uploading ? "در حال آپلود…" : "بارگذاری تصویر"}</span>
                <span className="text-[12px] leading-4 text-text-secondary">JPG, PNG</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
                />
              </label>
            </div>
          </div>

          <div>
            <div className={labelRow}>
              <span>محتوای مقاله</span>
              <span className="text-admin-danger">*</span>
            </div>
            <div className="rounded-[10px] border border-[#525252] bg-admin-card overflow-hidden focus-within:border-admin-gold transition-colors">
              <Toolbar onInsert={insert} />
              <textarea
                ref={bodyRef}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                rows={8}
                placeholder="متن کامل مقاله را اینجا بنویسید…"
                className="block w-full h-[191px] bg-transparent px-4 py-4 text-[14px] leading-5 text-white placeholder:text-text-secondary outline-none resize-y"
                required
              />
            </div>
          </div>
        </div>

        {/* Publication and metadata */}
        <div className={`${card} flex flex-col gap-2 p-5`}>
          <h2 className={panelHeading}>
            <LayersIcon className="text-admin-gold" />
            وضعیت انتشار
          </h2>
          <hr className={divider} />

          <div className="flex h-7 items-center gap-2 text-[12px] leading-4">
            <span className="text-text-secondary">وضعیت فعلی:</span>
            <span className={isEdit && initial?.status === "published" ? "text-admin-ok" : "text-text-secondary"}>
              {isEdit ? STATUS_LABEL[initial!.status] : "ذخیره‌نشده"}
            </span>
          </div>

          {publishedOnSite ? (
            <p className="text-[12px] leading-5 text-text-secondary">
              با ذخیره تغییرات، مقاله در وب‌سایت به‌روزرسانی می‌شود و وضعیت انتشار آن حفظ خواهد شد.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {STATUS_OPTIONS.map((o) => {
                const active = status === o.value;
                return (
                  <label key={o.value} className="flex min-h-[52px] items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value={o.value}
                      checked={active}
                      onChange={() => setStatus(o.value)}
                      className="peer sr-only"
                    />
                    <span
                      className={`mt-0.5 w-[22px] h-[22px] shrink-0 rounded-full border grid place-items-center transition-colors ${
                        active ? "border-admin-gold" : "border-[#a1a1aa]"
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full bg-admin-gold ${active ? "" : "opacity-0"}`} />
                    </span>
                    <span className="text-right">
                      <span className="block text-[14px] leading-5 text-white">{o.label}</span>
                      <span className="block text-[12px] leading-4 text-text-secondary mt-1">{o.hint}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          <hr className={divider} />

          <h2 className={panelHeading}>
            <CalendarIcon size={20} className="text-admin-gold" />
            تاریخ و ساعت انتشار
          </h2>

          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onFocus={() => setFocusedField("date")}
              onBlur={() => setFocusedField(null)}
              disabled={dateDisabled}
              dir="ltr"
              className={`${field} ${nativeIndicator} h-10 pl-3 pr-10 text-right text-transparent focus:text-white disabled:cursor-not-allowed`}
              aria-label="تاریخ انتشار"
            />
            {focusedField !== "date" && (
              <span
                aria-hidden
                dir="ltr"
                className={`pointer-events-none absolute inset-y-0 right-10 flex items-center text-[14px] leading-5 ${
                  dateDisabled ? "text-text-secondary" : "text-white"
                }`}
              >
                {publishedOnSite || status === "scheduled" ? faDateText : "انتخاب تاریخ انتشار"}
              </span>
            )}
            <CalendarIcon
              size={20}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-gold pointer-events-none"
            />
          </div>
          <div className="relative">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              onFocus={() => setFocusedField("time")}
              onBlur={() => setFocusedField(null)}
              disabled={dateDisabled}
              dir="ltr"
              className={`${field} ${nativeIndicator} h-10 pl-3 pr-10 text-right text-transparent focus:text-white disabled:cursor-not-allowed`}
              aria-label="ساعت انتشار"
            />
            {focusedField !== "time" && (
              <span
                aria-hidden
                dir="ltr"
                className={`pointer-events-none absolute inset-y-0 right-10 flex items-center text-[14px] leading-5 ${
                  dateDisabled ? "text-text-secondary" : "text-white"
                }`}
              >
                {publishedOnSite || status === "scheduled" ? faTimeText : "انتخاب ساعت انتشار"}
              </span>
            )}
            <ClockIcon size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-gold pointer-events-none" />
          </div>
          <p className="text-[12px] leading-5 text-text-secondary">
            {publishedOnSite ? "تاریخ و ساعت انتشار اولیه • فقط‌خواندنی" : "حداکثر تا ۳۰ روز آینده • به وقت تهران"}
          </p>

          <hr className={divider} />

          <h2 className={panelHeading}>
            <FolderIcon size={20} className="text-admin-gold" />
            دسته‌بندی
          </h2>
          <div className="relative">
            <select
              value={form.category_id ?? ""}
              onChange={(e) => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : null })}
              className={`${field} h-10 pl-9 pr-3 appearance-none cursor-pointer ${form.category_id ? "text-white" : "text-text-secondary"}`}
              aria-label="دسته‌بندی"
            >
              <option value="">انتخاب دسته‌بندی</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
          </div>

          <hr className={divider} />

          <h2 className={panelHeading}>
            <TagIcon className="text-admin-gold" />
            برچسب‌ها
          </h2>
          <div className="relative rounded-[8px] border border-[#414141] bg-admin-card p-2 focus-within:border-admin-gold transition-colors">
            {selectedTags.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1">
                {selectedTags.map((t) => (
                  <span
                    key={t.id}
                    className="flex h-7 items-center gap-1 rounded-full bg-[#303030] px-2 text-[12px] leading-4 text-white"
                  >
                    {t.name}
                    <button
                      type="button"
                      onClick={() => toggleTag(t.id)}
                      aria-label={`حذف برچسب ${t.name}`}
                      className="text-text-secondary hover:text-white transition-colors"
                    >
                      <CrossIcon size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              value={tagQuery}
              onChange={(e) => setTagQuery(e.target.value)}
              onFocus={() => setTagOpen(true)}
              onBlur={() => setTagOpen(false)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                const pick = tagMatches[0];
                if (pick) {
                  toggleTag(pick.id);
                  setTagQuery("");
                }
              }}
              placeholder="برچسب را وارد کنید و Enter بزنید…"
              aria-label="افزودن برچسب"
              className="block w-full bg-transparent text-[12px] leading-5 text-white placeholder:text-text-secondary outline-none"
            />
            {tagOpen && tagMatches.length > 0 && (
              <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-40 overflow-y-auto rounded-[8px] border border-[#414141] bg-admin-card p-1">
                {tagMatches.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      toggleTag(t.id);
                      setTagQuery("");
                    }}
                    className="block w-full rounded-[6px] px-2 py-1.5 text-right text-[12px] leading-4 text-white hover:bg-admin-cardAlt transition-colors"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
