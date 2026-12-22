"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api-client";
import { faDateNumeric, faNum, faTime, isoToDateInput, isoToTimeInput } from "@/lib/admin-format";
import type { ArticleStatus, Category, Podcast, Tag } from "@/lib/types";
import {
  CalendarIcon,
  FolderIcon,
  HeadphonesIcon,
  ImageIcon,
  PencilIcon,
  SendIcon,
  TrashIcon,
} from "@/components/admin/icons";
import { statusLabel } from "@/components/admin/StatusPill";

type Chapter = { title: string; start_seconds: number };

type Props = {
  initial?: Podcast & {
    tags?: { id: number; name?: string; slug?: string }[];
    chapters?: Chapter[];
  };
  onSaved?: (p: Podcast) => void;
};

const SEASONS = ["فصل ۱", "فصل ۲: مهارت‌های ذهنی", "فصل ۳: تمرین و پیوستگی"];
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const empty = {
  title: "",
  subtitle: "",
  description: "",
  summary: "",
  cover_url: "",
  audio_url: "",
  duration_seconds: 0,
  duration_text: "",
  episode_number: "",
  category_id: "",
  transcript: "",
  tag_ids: [] as number[],
  chapters: [
    { title: "", start_seconds: 0 },
    { title: "", start_seconds: 0 },
  ] as Chapter[],
  publish_mode: "published" as "published" | "scheduled",
  published_date: "",
  published_time: "",
  featured: false,
};

function normalizeDigits(s: string): string {
  return s.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

function toSeconds(s: string): number {
  const clean = normalizeDigits(s.trim());
  const parts = clean.split(":").map(Number);
  if (parts.length < 1 || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  return parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2]
    : parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
}

function toTimeText(sec: number): string {
  if (!sec) return "";
  return faNum(Math.floor(sec / 60)) + ":" + normalizeDigits(String(sec % 60).padStart(2, "0"));
}

function toClockText(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return normalizeDigits(String(m).padStart(2, "0")) + ":" + normalizeDigits(String(s).padStart(2, "0"));
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

const inputCls =
  "w-full rounded-[8px] border border-[#414141] bg-[#171717] px-3 text-[14px] leading-5 text-white placeholder:text-[#a1a1aa] outline-none transition-colors focus:border-admin-gold";

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <div className="flex h-6 items-center gap-1 text-[14px] leading-5 text-white">
      <span>{label}</span>
      {required && <span className="text-[#f87171]" aria-hidden="true">*</span>}
    </div>
  );
}

function SectionHeading({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div className="flex h-7 items-center gap-2">
      <span className="shrink-0 text-admin-gold" aria-hidden="true">{icon}</span>
      <span className="text-[16px] leading-6 font-medium text-white">{label}</span>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-admin-line" />;
}

function ClockIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5.5l3.5 2" /></svg>;
}
function LayersIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></svg>;
}
function TagIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 13.5 13.5 20.5a2 2 0 0 1-2.8 0L3.5 13.3V4.5a1 1 0 0 1 1-1h8.8l7.2 7.2a2 2 0 0 1 0 2.8Z" /><circle cx="8" cy="8" r="1.3" /></svg>;
}
function FileTextIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-6-6Z" /><path d="M13 3v6h6" /></svg>;
}
function SaveIcon({ color = "currentColor" }: { color?: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5V4Z" /><path d="M8 4v6h7V4M8 20v-7h8v7" /></svg>;
}
function XIcon({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}
function ChevronIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
}
function MusicIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={size >= 28 ? 2.1 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></svg>;
}
function UploadIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M8 8l4-4 4 4" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>;
}
function VolumeIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11" /></svg>;
}
function DownloadIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M8 11l4 4 4-4M5 19h14" /></svg>;
}
function ExpandIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" /></svg>;
}
function PlusIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}

function HeaderAction({
  label, icon, className, widthClass, disabled, onClick, href, target,
}: {
  label: string;
  icon: React.ReactNode;
  className: string;
  widthClass?: string;
  disabled?: boolean;
  onClick?: () => void;
  href?: string;
  target?: string;
}) {
  const cls = `inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-3 text-[16px] leading-6 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold ${widthClass ?? ""} ${className}`;
  if (href) {
    return <Link href={href} target={target} rel={target ? "noopener noreferrer" : undefined} className={cls}>{label}<span className="shrink-0">{icon}</span></Link>;
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${cls} ${disabled ? "cursor-not-allowed" : ""}`}>
      {label}<span className="shrink-0">{icon}</span>
    </button>
  );
}

/** Native date/time picker with an exact Figma-styled Persian overlay. */
function PodcastEditorDateField({
  kind, value, display, placeholder, onChange, disabled,
}: {
  kind: "date" | "time";
  value: string;
  display?: string;
  placeholder: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
}) {
  const Icon = kind === "date" ? CalendarIcon : ClockIcon;
  return (
    <div className={`relative flex h-10 w-full items-center gap-2 rounded-[8px] border border-[#414141] bg-[#171717] px-3 focus-within:border-admin-gold ${disabled ? "opacity-80" : ""}`}>
      <span className="shrink-0 text-admin-gold" aria-hidden="true"><Icon size={20} /></span>
      <span className={`min-w-0 flex-1 text-right text-[14px] leading-5 ${display ? "text-white" : "text-[#a1a1aa]"}`}>
        {display || placeholder}
      </span>
      {!disabled && (
        <input
          type={kind}
          value={value}
          aria-label={kind === "date" ? "تاریخ انتشار" : "ساعت انتشار"}
          onChange={(e) => onChange?.(e.target.value)}
          onClick={(e) => {
            try { (e.currentTarget as HTMLInputElement).showPicker?.(); } catch { /* unsupported */ }
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      )}
    </div>
  );
}

const WAVE_BARS = [
  4, 24, 21, 24, 4, 19, 11, 9, 13, 23, 10, 32, 31, 7, 18, 6, 29, 29, 6, 18, 7, 31, 32, 10, 23,
  13, 9, 11, 19, 4, 24, 21, 24, 4, 19, 11, 9, 13, 23, 10, 32, 31, 7, 18, 6, 29, 29, 6, 18, 7,
];

function PodcastEditorAudio({
  url, durationSeconds, onClear,
}: {
  url: string;
  durationSeconds: number;
  onClear: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sizeLabel, setSizeLabel] = useState("");
  const filename = url.split("/").pop()?.split("?")[0] || "audio.mp3";
  const ext = (filename.split(".").pop() || "MP3").toUpperCase();

  useEffect(() => {
    let active = true;
    fetch(url, { method: "HEAD" })
      .then((r) => {
        const len = Number(r.headers.get("content-length") || 0);
        if (active && len > 0) setSizeLabel(formatBytes(len));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [url]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); }
    else { a.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  return (
    <div className="rounded-[10px] border border-[#525252] bg-[#171717] p-3 pb-[18px]">
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
      />
      <div className="flex h-11 items-center gap-3">
        <span className="shrink-0 text-white" aria-hidden="true"><VolumeIcon /></span>
        <span className="shrink-0 text-[14px] leading-5 text-white" dir="ltr">{toTimeText(durationSeconds)}</span>
        <div dir="ltr" className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1" aria-hidden="true">
          {WAVE_BARS.map((h, i) => (
            <span key={i} className="w-[3px] shrink-0 rounded-[2px]" style={{ height: `${h}px`, backgroundColor: i < 3 ? "#c9a84c" : "#747474" }} />
          ))}
        </div>
        <span className="w-6 shrink-0 text-[12px] leading-4 text-white" dir="ltr">{toClockText(elapsed)}</span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "توقف پخش" : "پخش فایل صوتی"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-admin-gold text-black transition-colors hover:bg-admin-goldHover"
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1" /><rect x="14" y="4" width="5" height="16" rx="1" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M7 4.5v15l13-7.5L7 4.5Z" /></svg>
          )}
        </button>
      </div>
      <div className="mt-2 flex h-10 items-center gap-2 rounded-[8px] bg-admin-cardAlt px-2">
        <span className="shrink-0 text-admin-gold" aria-hidden="true"><MusicIcon size={20} /></span>
        <span className="shrink-0 whitespace-nowrap text-[12px] leading-4 text-[#a1a1aa]" dir="ltr">
          {ext}{sizeLabel ? `  |  ${sizeLabel}` : ""}
        </span>
        <span className="min-w-0 flex-1" />
        <span className="truncate text-[12px] leading-4 text-white" dir="ltr">{filename}</span>
        <a
          href={url}
          download={filename}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="دانلود فایل صوتی"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#353535] text-white"
        >
          <DownloadIcon />
        </a>
        <button
          type="button"
          onClick={onClear}
          aria-label="حذف فایل صوتی"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#353535] text-white"
        >
          <TrashIcon size={16} />
        </button>
      </div>
    </div>
  );
}

/** Chapter row with local timestamp draft so typing stays smooth. */
function PodcastEditorChapterRow({
  index, chapter, onChange, onRemove,
}: {
  index: number;
  chapter: Chapter;
  onChange: (c: Chapter) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState(chapter.start_seconds ? toTimeText(chapter.start_seconds) : "۰۰:۰۰");
  return (
    <div className="flex items-center gap-2">
      <span className="w-[30px] shrink-0 text-center text-[12px] leading-4 text-[#a1a1aa]">{faNum(index + 1)}</span>
      <input
        aria-label={`عنوان بخش ${index + 1}`}
        value={chapter.title}
        onChange={(e) => onChange({ ...chapter, title: e.target.value })}
        placeholder="عنوان بخش را وارد کنید…"
        className={`${inputCls} h-11 min-w-0 flex-1`}
      />
      <div className="relative flex h-10 w-[126px] shrink-0 items-center gap-2 rounded-[8px] border border-[#414141] bg-[#171717] px-3 focus-within:border-admin-gold">
        <span className="shrink-0 text-admin-gold" aria-hidden="true"><ClockIcon size={20} /></span>
        <div className="flex-1" />
        <input
          aria-label={`زمان شروع بخش ${index + 1}`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            onChange({ ...chapter, start_seconds: toSeconds(e.target.value) });
          }}
          className="w-14 min-w-0 bg-transparent text-center text-[14px] leading-5 text-white outline-none"
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`حذف بخش ${index + 1}`}
        className="grid h-8 w-[32px] shrink-0 place-items-center rounded-[8px] text-[#a1a1aa] hover:text-white"
      >
        <XIcon size={18} />
      </button>
    </div>
  );
}

export function PodcastForm({ initial, onSaved }: Props) {
  const isEdit = !!initial;
  const [cats, setCats] = useState<Category[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [uploading, setUploading] = useState<"cover" | "audio" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() => {
    if (!initial) return empty;
    return {
      title: initial.title ?? "",
      subtitle: initial.subtitle ?? "",
      description: initial.description ?? "",
      summary: initial.summary ?? "",
      cover_url: initial.cover_url ?? "",
      audio_url: initial.audio_url ?? "",
      duration_seconds: initial.duration_seconds ?? 0,
      duration_text: toTimeText(initial.duration_seconds ?? 0),
      episode_number: initial.episode_number != null ? String(initial.episode_number) : "",
      category_id: initial.category_id != null ? String(initial.category_id) : "",
      transcript: initial.transcript ?? "",
      tag_ids: (initial.tags ?? []).map((t) => t.id),
      chapters: (initial.chapters ?? []).map((c) => ({ title: c.title, start_seconds: c.start_seconds })),
      publish_mode: (initial.status === "scheduled" ? "scheduled" : "published") as "published" | "scheduled",
      published_date: isoToDateInput(initial.published_at ?? null),
      published_time: isoToTimeInput(initial.published_at ?? null),
      featured: false,
    };
  });

  const coverInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiGet<Category[]>("/api/categories").then(setCats).catch(() => {});
    apiGet<Tag[]>("/api/tags").then(setAllTags).catch(() => {});
  }, []);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const upload = async (kind: "cover" | "audio", file: File) => {
    setUploading(kind);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا در آپلود فایل");
      set(kind === "cover" ? "cover_url" : "audio_url", json.data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در آپلود فایل");
    } finally {
      setUploading(null);
    }
  };

  const addTag = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    const found = allTags.find((t) => t.name === clean || t.slug === clean);
    if (found) {
      if (!form.tag_ids.includes(found.id)) set("tag_ids", [...form.tag_ids, found.id]);
      setTagInput("");
    } else {
      setError("برچسبی با این نام یافت نشد. ابتدا آن را در بخش برچسب‌ها بسازید.");
    }
  };

  const submit = async (status: ArticleStatus, overridePublishedAt?: string) => {
    setSaving(true);
    setError(null);
    setMessage(null);
    const missing = [
      !form.title.trim() && "عنوان پادکست",
      !form.subtitle.trim() && "فصل",
      !form.episode_number.trim() && "شماره اپیزود",
      !form.audio_url && "فایل صوتی",
      !form.cover_url && "تصویر کاور",
      !form.description.trim() && "توضیح کوتاه",
    ].filter(Boolean);
    if (missing.length > 0) {
      setError(`فیلدهای الزمی را تکمیل کنید: ${missing.join("، ")}`);
      setSaving(false);
      return;
    }
    const publishedAt = overridePublishedAt ?? (status === "scheduled"
      ? [form.published_date, form.published_time || "08:00"].join("T")
      : undefined);
    if (status === "scheduled" && !form.published_date) {
      setError("برای زمان‌بندی انتشار، تاریخ را انتخاب کنید.");
      setSaving(false);
      return;
    }
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      summary: form.summary.trim(),
      cover_url: form.cover_url,
      audio_url: form.audio_url,
      duration_seconds: toSeconds(form.duration_text) || form.duration_seconds,
      episode_number: Number(form.episode_number) || null,
      transcript: form.transcript.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      tag_ids: form.tag_ids,
      chapters: form.chapters.filter((c) => c.title.trim()),
      status,
      ...(publishedAt ? { published_at: publishedAt } : {}),
    };
    try {
      const res = await fetch(isEdit ? `/api/admin/podcasts/${initial!.id}` : "/api/admin/podcasts", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا در ذخیره پادکست");
      setMessage(isEdit ? "با موفقیت ذخیره شد ✓" : "پادکست با موفقیت ایجاد شد ✓");
      onSaved?.(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ذخیره پادکست");
    } finally {
      setSaving(false);
    }
  };

  const canPublish = !!(
    form.title.trim() && form.subtitle.trim() && form.episode_number.trim() &&
    form.audio_url && form.cover_url && form.description.trim()
  );
  const publishMode = isEdit ? "published" : form.publish_mode;
  const publishedDisplay = isEdit && !!initial?.published_at;
  const seasonOptions = SEASONS.includes(form.subtitle) || !form.subtitle ? SEASONS : [form.subtitle, ...SEASONS];
  const selectedTags = form.tag_ids.map((id) => allTags.find((t) => t.id === id)).filter((t): t is Tag => !!t);

  return (
    <div className="flex flex-col gap-6">
      {(error || message) && (
        <div
          role={error ? "alert" : "status"}
          className={`rounded-[8px] border px-4 py-3 text-[14px] leading-5 ${
            error ? "border-admin-danger/40 bg-[#2c1717] text-admin-danger" : "border-admin-ok/40 bg-admin-okBg text-admin-ok"
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="flex min-h-16 flex-wrap items-center gap-4">
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <span className="text-admin-gold" aria-hidden="true"><HeadphonesIcon size={28} /></span>
            <h1 className="text-[30px] leading-[38px] font-normal text-white">
              {isEdit ? "ویرایش پادکست" : "ایجاد پادکست"}
            </h1>
          </div>
          <p className="text-[14px] leading-5 text-[#a1a1aa]">
            {isEdit ? "ویرایش و به‌روزرسانی اپیزود منتشرشده" : "بارگذاری و انتشار اپیزود جدید"}
          </p>
        </div>
        <div className="flex-1" />
        <div dir="ltr" className="flex flex-wrap items-center gap-4">
          {isEdit ? (
            <>
              <HeaderAction
                label="ذخیره تغییرات"
                icon={<SaveIcon color="#000000" />}
                widthClass="w-[190px]"
                disabled={saving}
                onClick={() => submit((initial!.status as ArticleStatus) || "published")}
                className="border border-admin-gold bg-admin-gold text-black hover:bg-admin-goldHover"
              />
              <HeaderAction
                label="مشاهده در وب‌سایت"
                icon={<SaveIcon />}
                widthClass="w-[222px]"
                href={`/podcasts/${initial!.slug}`}
                target="_blank"
                className="border border-[#525252] bg-[#171717] text-white hover:border-admin-gold"
              />
              <HeaderAction
                label="انصراف"
                icon={<XIcon />}
                widthClass="w-[114px]"
                href="/admin/podcasts"
                className="border border-[#525252] bg-[#171717] text-white hover:border-admin-gold"
              />
            </>
          ) : (
            <>
              <HeaderAction
                label={publishMode === "scheduled" ? "زمان‌بندی پادکست" : "انتشار پادکست"}
                icon={<SendIcon size={20} />}
                widthClass="w-[184px]"
                disabled={saving || !canPublish}
                onClick={() => submit(publishMode)}
                className={canPublish
                  ? "border border-admin-gold bg-admin-gold text-black hover:bg-admin-goldHover"
                  : "border border-[#414141] bg-[#303030] text-[#a1a1aa]"}
              />
              <HeaderAction
                label="ذخیره پیش‌نویس"
                icon={<SaveIcon />}
                widthClass="w-[190px]"
                disabled={saving}
                onClick={() => submit("draft")}
                className="border border-[#525252] bg-[#171717] text-white hover:border-admin-gold"
              />
              <HeaderAction
                label="انصراف"
                icon={<XIcon />}
                widthClass="w-[114px]"
                href="/admin/podcasts"
                className="border border-[#525252] bg-[#171717] text-white hover:border-admin-gold"
              />
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
          <section className="flex flex-col gap-3 rounded-[12px] border border-admin-line bg-admin-card p-5">
            <div className="flex flex-col gap-2">
              <FieldLabel label="عنوان پادکست" required />
              <input
                aria-label="عنوان پادکست"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="عنوان اپیزود را وارد کنید…"
                className={`${inputCls} h-11`}
              />
            </div>

            <div className="flex flex-col gap-1">
              <FieldLabel label="خلاصه اپیزود" />
              <textarea
                aria-label="خلاصه اپیزود"
                value={form.summary}
                maxLength={350}
                onChange={(e) => set("summary", e.target.value)}
                placeholder="توضیحی درباره محتوای این اپیزود بنویسید…"
                className={`${inputCls} h-[74px] resize-none py-3`}
              />
              <div className="flex h-[18px] items-center justify-end text-[12px] leading-4 text-[#a1a1aa]">
                {faNum(form.summary.length)} / ۳۵۰ کاراکتر
              </div>
            </div>

            <div className="grid grid-cols-[249fr_176fr_249fr] gap-4">
              <div className="flex flex-col gap-2">
                <FieldLabel label="فصل" required />
                <div className="relative">
                  <select
                    aria-label="فصل"
                    value={form.subtitle}
                    onChange={(e) => set("subtitle", e.target.value)}
                    className={`${inputCls} h-10 appearance-none pl-10`}
                  >
                    <option value="">انتخاب فصل</option>
                    {seasonOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a1a1aa]" aria-hidden="true">
                    <ChevronIcon />
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <FieldLabel label="شماره اپیزود" required />
                <input
                  aria-label="شماره اپیزود"
                  type="number"
                  min={1}
                  value={form.episode_number}
                  onChange={(e) => set("episode_number", e.target.value)}
                  placeholder="مثلاً ۸"
                  className={`${inputCls} h-11`}
                />
              </div>
              <div className="flex flex-col gap-2">
                <FieldLabel label="مدت زمان" />
                <div className="relative flex h-10 items-center gap-2 rounded-[8px] border border-[#414141] bg-[#171717] px-3 focus-within:border-admin-gold">
                  <span className="shrink-0 text-admin-gold" aria-hidden="true"><ClockIcon size={20} /></span>
                  <div className="flex-1" />
                  <input
                    aria-label="مدت زمان"
                    value={form.duration_text}
                    onChange={(e) => set("duration_text", e.target.value)}
                    placeholder="مثلاً ۲۸:۱۷"
                    className="w-24 min-w-0 bg-transparent text-center text-[14px] leading-5 text-white placeholder:text-[#a1a1aa] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel label="فایل صوتی پادکست" required />
              <input
                ref={audioInput}
                type="file"
                accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && upload("audio", e.target.files[0])}
              />
              {form.audio_url ? (
                <PodcastEditorAudio
                  url={form.audio_url}
                  durationSeconds={toSeconds(form.duration_text) || form.duration_seconds}
                  onClear={() => set("audio_url", "")}
                />
              ) : (
                <div className="flex min-h-[146px] flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#656565] bg-[#171717] p-3">
                  <span className="text-white" aria-hidden="true"><MusicIcon size={28} /></span>
                  <p className="text-center text-[14px] leading-5 text-white">فایل صوتی اپیزود را بارگذاری کنید</p>
                  <p className="flex items-center gap-1 text-center text-[12px] leading-4 text-[#a1a1aa]">
                    <span>حجم مجاز مطابق تنظیمات سرور</span><span>•</span><span dir="ltr">MP3, M4A</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => audioInput.current?.click()}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-admin-gold px-3 text-[14px] leading-5 text-admin-gold transition-colors hover:bg-admin-goldSoft"
                  >
                    {uploading === "audio" ? "در حال آپلود…" : "انتخاب فایل"}
                    <UploadIcon />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel label="تصویر کاور" required />
              <div className="flex flex-col gap-4 sm:flex-row">
                <input
                  ref={coverInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && upload("cover", e.target.files[0])}
                />
                <div className="relative h-[150px] w-full overflow-hidden rounded-[10px] border border-[#414141] bg-[#252525] sm:w-[400px] sm:shrink-0">
                  {form.cover_url ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.cover_url} alt="پیش‌نمایش کاور پادکست" className="h-full w-full object-cover" />
                      <div className="absolute left-2 top-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => coverInput.current?.click()}
                          aria-label="ویرایش تصویر کاور"
                          className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#303030] text-white"
                        >
                          <PencilIcon size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => set("cover_url", "")}
                          aria-label="حذف تصویر کاور"
                          className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#303030] text-white"
                        >
                          <TrashIcon size={18} />
                        </button>
                      </div>
                      <a
                        href={form.cover_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="نمایش کاور در اندازه کامل"
                        className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-[8px] bg-[#303030] text-[#d4d4d8] hover:text-white"
                      >
                        <ExpandIcon />
                      </a>
                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-[#a1a1aa]">
                      <ImageIcon size={38} />
                      <span className="text-[12px] leading-4">پیش‌نمایش کاور</span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => coverInput.current?.click()}
                  className="flex h-[150px] flex-1 flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#656565] bg-[#171717] p-3 transition-colors hover:border-admin-gold"
                >
                  <span className="text-white" aria-hidden="true"><ImageIcon size={30} /></span>
                  <span className="text-[14px] leading-5 text-white">
                    {uploading === "cover" ? "در حال آپلود…" : form.cover_url ? "تغییر تصویر کاور" : "بارگذاری تصویر کاور"}
                  </span>
                  <span className="flex items-center gap-1 text-[12px] leading-4 text-[#a1a1aa]">
                    <span>نسبت پیشنهادی ۱:۱</span><span>•</span><span dir="ltr">JPG, PNG</span>
                  </span>
                </button>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-[12px] border border-admin-line bg-admin-card p-5">
            <SectionHeading label="اطلاعات تکمیلی اپیزود" icon={<FileTextIcon />} />

            <div className="flex flex-col gap-2">
              <FieldLabel label="توضیح کوتاه" required />
              <textarea
                aria-label="توضیح کوتاه"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="توضیح کوتاهی برای کارت پادکست بنویسید…"
                className={`${inputCls} h-[58px] resize-none py-3`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel label="نقل‌قول منتخب" />
              <textarea
                aria-label="نقل‌قول منتخب"
                value={form.transcript}
                onChange={(e) => set("transcript", e.target.value)}
                placeholder="یک جمله کلیدی از اپیزود وارد کنید…"
                className={`${inputCls} h-[58px] resize-none py-3`}
              />
            </div>

            <Divider />

            <SectionHeading label="بخش‌بندی زمانی اپیزود" icon={<LayersIcon />} />

            <div className="flex h-[30px] items-center gap-3 rounded-[6px] bg-[#222222] px-1 text-[12px] leading-4 text-[#a1a1aa]">
              <span className="w-[30px] shrink-0 text-center">#</span>
              <span className="min-w-0 flex-1 text-right">عنوان بخش</span>
              <span className="w-[126px] shrink-0 text-center">زمان شروع</span>
              <span className="w-[32px] shrink-0 text-center">عملیات</span>
            </div>

            <div className="flex flex-col gap-3">
              {form.chapters.map((c, i) => (
                <PodcastEditorChapterRow
                  key={i}
                  index={i}
                  chapter={c}
                  onChange={(next) => set("chapters", form.chapters.map((old, idx) => (idx === i ? next : old)))}
                  onRemove={() => set("chapters", form.chapters.filter((_, idx) => idx !== i))}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => set("chapters", [...form.chapters, { title: "", start_seconds: 0 }])}
              className="flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[#414141] text-[14px] leading-5 text-admin-gold transition-colors hover:border-admin-gold hover:bg-admin-goldSoft"
            >
              افزودن بخش جدید
              <PlusIcon />
            </button>
          </section>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[12px] border border-admin-line bg-admin-card p-5 lg:w-[352px]">
          <SectionHeading label="وضعیت انتشار" icon={<LayersIcon />} />
          <Divider />

          {isEdit ? (
            <>
              <div className="flex h-10 items-center gap-2 rounded-[8px] bg-[#203329] px-3">
                <span className="text-[14px] leading-5 text-white">وضعیت فعلی:</span>
                <span className="text-[14px] leading-5 text-admin-ok">{statusLabel(initial!.status)}</span>
              </div>
              <p className="text-[12px] leading-5 text-[#a1a1aa]">
                {initial!.status === "published"
                  ? "با ذخیره تغییرات، اپیزود در وب‌سایت به‌روزرسانی می‌شود و وضعیت انتشار آن حفظ خواهد شد."
                  : "با ذخیره تغییرات، وضعیت انتشار فعلی اپیزود حفظ خواهد شد."}
              </p>
            </>
          ) : (
            <div className="flex flex-col gap-3" role="radiogroup" aria-label="وضعیت انتشار">
              {([
                { mode: "published", title: "انتشار فوری", desc: "انتشار پادکست پس از تأیید" },
                { mode: "scheduled", title: "زمان‌بندی انتشار", desc: "انتشار در تاریخ و ساعت انتخاب‌شده" },
              ] as const).map((opt) => {
                const on = form.publish_mode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("publish_mode", opt.mode)}
                    className="flex min-h-[54px] items-center gap-2 py-1 text-right"
                  >
                    <span className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border ${on ? "border-admin-gold" : "border-[#a1a1aa]"}`}>
                      {on && <span className="h-3 w-3 rounded-full bg-admin-gold" />}
                    </span>
                    <div className="flex flex-1 flex-col gap-1">
                      <span className="text-[14px] leading-5 text-white">{opt.title}</span>
                      <span className="text-[12px] leading-4 text-[#a1a1aa]">{opt.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <Divider />

          <SectionHeading
            label={isEdit ? "تاریخ و ساعت انتشار اولیه" : "تاریخ و ساعت انتشار"}
            icon={<CalendarIcon size={20} />}
          />
          {isEdit ? (
            <>
              <PodcastEditorDateField
                kind="date"
                value={isoToDateInput(initial!.published_at ?? null)}
                display={publishedDisplay ? faDateNumeric(initial!.published_at) : "تاریخ انتشار ثبت‌شده"}
                placeholder="تاریخ انتشار ثبت‌شده"
                disabled
              />
              <PodcastEditorDateField
                kind="time"
                value={isoToTimeInput(initial!.published_at ?? null)}
                display={publishedDisplay ? faTime(initial!.published_at) : "ساعت انتشار ثبت‌شده"}
                placeholder="ساعت انتشار ثبت‌شده"
                disabled
              />
              <p className="text-[12px] leading-5 text-[#a1a1aa]">
                {publishedDisplay ? "تاریخ و ساعت انتشار اولیه • فقط خواندنی" : "تاریخ و ساعت انتشار اولیه • داده نمونه در دسترس نیست"}
              </p>
            </>
          ) : (
            <>
              <PodcastEditorDateField
                kind="date"
                value={form.published_date}
                onChange={(v) => set("published_date", v)}
                display={form.published_date ? faDateNumeric(form.published_date) : undefined}
                placeholder="انتخاب تاریخ انتشار"
              />
              <PodcastEditorDateField
                kind="time"
                value={form.published_time}
                onChange={(v) => set("published_time", v)}
                display={form.published_time ? normalizeDigits(form.published_time) : undefined}
                placeholder="انتخاب ساعت انتشار"
              />
              <p className="text-[12px] leading-5 text-[#a1a1aa]">حداکثر تا ۳۰ روز آینده • به وقت تهران (نمونه)</p>
            </>
          )}

          <Divider />

          <SectionHeading label="دسته‌بندی" icon={<FolderIcon size={20} />} />
          <div className="relative">
            <select
              aria-label="دسته‌بندی"
              value={form.category_id}
              onChange={(e) => set("category_id", e.target.value)}
              className={`${inputCls} h-10 appearance-none pl-10`}
            >
              <option value="">انتخاب دسته‌بندی</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a1a1aa]" aria-hidden="true">
              <ChevronIcon />
            </span>
          </div>

          <Divider />

          <SectionHeading label="برچسب‌ها" icon={<TagIcon />} />
          <div className="flex min-h-[38px] flex-col gap-2 rounded-[8px] border border-[#414141] bg-[#171717] p-2 focus-within:border-admin-gold">
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedTags.map((t) => (
                  <span key={t.id} className="inline-flex h-7 items-center gap-1 rounded-[14px] bg-[#303030] px-2 text-[12px] leading-4 text-white">
                    {t.name}
                    <button
                      type="button"
                      onClick={() => set("tag_ids", form.tag_ids.filter((id) => id !== t.id))}
                      aria-label={`حذف برچسب ${t.name}`}
                      className="text-[#a1a1aa] hover:text-white"
                    >
                      <XIcon size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              list="podcast-editor-tags"
              aria-label="برچسب‌ها"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); addTag(tagInput); }
              }}
              placeholder="برچسب را وارد کنید و Enter بزنید…"
              className="w-full bg-transparent text-right text-[12px] leading-5 text-white placeholder:text-[#a1a1aa] outline-none"
            />
            <datalist id="podcast-editor-tags">
              {allTags.map((t) => <option key={t.id} value={t.name} />)}
            </datalist>
          </div>

          <Divider />

          <div className="flex h-[34px] items-center justify-between gap-3">
            <span className="text-[14px] leading-5 text-white">نمایش در صفحه اصلی</span>
            <button
              type="button"
              role="switch"
              aria-checked={form.featured}
              aria-label="نمایش در صفحه اصلی"
              onClick={() => set("featured", !form.featured)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${form.featured ? "bg-admin-gold" : "bg-[#383838]"}`}
            >
              <span className={`absolute top-1 h-[18px] w-[18px] rounded-full bg-white transition-all ${form.featured ? "left-1" : "right-1"}`} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
