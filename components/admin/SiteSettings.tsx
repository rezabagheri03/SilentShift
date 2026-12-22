"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api-client";
import type { Faq } from "@/lib/types";
import { XIcon } from "@/components/ui/Icons";
import {
  CheckCircleIcon,
  FileIcon,
  FolderIcon,
  PencilIcon,
  SlidersIcon,
  TrashIcon,
} from "@/components/admin/icons";

const card = "rounded-[12px] border border-admin-line bg-admin-card";
const field =
  "h-[44px] w-full rounded-[8px] border border-[#414141] bg-[#1b1b1d] px-3 text-[14px] text-white placeholder:text-text-tertiary outline-none focus:border-admin-gold transition-colors";
const area =
  "w-full rounded-[8px] border border-[#414141] bg-[#1b1b1d] px-3 py-3 text-[14px] text-white placeholder:text-text-tertiary outline-none focus:border-admin-gold transition-colors resize-none";
const goldBtn =
  "inline-flex h-[44px] items-center justify-center gap-2 rounded-[8px] bg-admin-gold px-5 text-[14px] font-medium text-[#0a0a0a] hover:bg-admin-goldHover disabled:opacity-50 transition-colors";
const outlineBtn =
  "inline-flex h-[44px] items-center justify-center gap-2 rounded-[8px] border border-[#414141] px-5 text-[14px] text-white hover:border-admin-gold hover:text-admin-gold disabled:opacity-50 transition-colors";
const iconBtn =
  "grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#242424] text-white hover:text-admin-gold transition-colors";
const label = "mb-2 block text-[14px] text-white";

const TABS = [
  { key: "categories", label: "دسته‌ها" },
  { key: "tags", label: "تگ‌ها" },
  { key: "faqs", label: "پرسش‌های متداول" },
  { key: "content", label: "محتوای صفحات" },
] as const;

type Row = { id: number; name: string; slug: string };

function TaxonomyPanel({
  kind,
  title,
  hint,
  endpoint,
}: {
  kind: "category" | "tag";
  title: string;
  hint: string;
  endpoint: "categories" | "tags";
}) {
  const [list, setList] = useState<Row[]>([]);
  const [form, setForm] = useState({ name: "", slug: "" });
  const [edit, setEdit] = useState<Row | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reload = () => apiGet<Row[]>(`/api/${endpoint}`).then(setList).catch(() => {});
  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiPost(`/api/admin/${endpoint}`, form);
      setForm({ name: "", slug: "" });
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async () => {
    if (!edit) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/${endpoint}/${edit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: edit.name, slug: edit.slug }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا");
      setEdit(null);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    }
  };

  const remove = async (id: number) => {
    const warning =
      kind === "category"
        ? "حذف این دسته؟ مقالات و پادکست‌های مرتبط به «بدون دسته» تغییر می‌کنند."
        : "حذف این تگ؟";
    if (!confirm(warning)) return;
    try {
      await apiDelete(`/api/admin/${endpoint}/${id}`);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    }
  };

  return (
    <div className="space-y-5">
      <section className={`${card} p-5`}>
        <h2 className="mb-1 flex items-center gap-2 text-[16px] font-semibold text-white">
          <span className="text-admin-gold">
            {kind === "category" ? <FolderIcon size={20} /> : <FileIcon size={20} />}
          </span>
          افزودن {kind === "category" ? "دسته جدید" : "تگ جدید"}
        </h2>
        <p className="text-[13px] text-text-secondary">{hint}</p>
        <form onSubmit={create} className="mt-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] items-end gap-4">
          <label className="block">
            <span className={label}>نام {kind === "category" ? "دسته" : "تگ"} *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={kind === "category" ? "مثلاً توسعه فردی" : "مثلاً تمرکز"}
              className={field}
            />
          </label>
          <label className="block">
            <span className={label}>شناسه (اختیاری، انگلیسی)</span>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="my-slug"
              dir="ltr"
              className={`${field} text-left`}
            />
          </label>
          <button type="submit" disabled={saving} className={goldBtn}>
            {saving ? "در حال ذخیره…" : "افزودن"}
          </button>
        </form>
        {error && <p role="alert" className="mt-3 text-[13px] text-admin-danger">{error}</p>}
      </section>

      <section className={`${card} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-admin-line bg-admin-card px-5 py-3">
          <h2 className="text-[16px] font-semibold text-white">{title}</h2>
          <span className="text-[12px] text-text-tertiary">{list.length.toLocaleString("fa-IR")} مورد</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead>
              <tr className="h-[48px] border-b border-admin-line bg-[#1b1b1b] text-white">
                <th className="px-5 text-right font-medium">نام</th>
                <th className="px-5 text-right font-medium">شناسه</th>
                <th className="px-5 text-left font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-line">
              {list.map((row) => (
                <tr key={row.id} className="h-[62px]">
                  <td className="px-5 text-white">
                    {edit?.id === row.id ? (
                      <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className={field} />
                    ) : (
                      row.name
                    )}
                  </td>
                  <td className="px-5 text-text-secondary" dir="ltr">
                    {edit?.id === row.id ? (
                      <input value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} className={`${field} text-left`} />
                    ) : (
                      <span className="block text-left">{row.slug}</span>
                    )}
                  </td>
                  <td className="px-5">
                    <div className="flex items-center justify-end gap-2">
                      {edit?.id === row.id ? (
                        <>
                          <button type="button" onClick={saveEdit} aria-label="ذخیره" className={iconBtn}>
                            <CheckCircleIcon size={16} />
                          </button>
                          <button type="button" onClick={() => setEdit(null)} aria-label="لغو" className={iconBtn}>
                            <XIcon size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => setEdit(row)} aria-label="ویرایش" className={iconBtn}>
                            <PencilIcon size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(row.id)}
                            aria-label="حذف"
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#242424] text-admin-danger hover:bg-[#3a2222] transition-colors"
                          >
                            <TrashIcon size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-14 text-center text-[13px] text-text-tertiary">
                    هنوز {kind === "category" ? "دسته‌ای" : "تگی"} ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function FaqPanel() {
  const [list, setList] = useState<Faq[]>([]);
  const [form, setForm] = useState({ question: "", answer: "", sort_order: 999 });
  const [edit, setEdit] = useState<Faq | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reload = () => apiGet<Faq[]>("/api/faqs").then(setList).catch(() => {});
  useEffect(() => {
    reload();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiPost("/api/admin/faqs", form);
      setForm({ question: "", answer: "", sort_order: 999 });
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async () => {
    if (!edit) return;
    try {
      const res = await fetch(`/api/admin/faqs/${edit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: edit.question, answer: edit.answer, sort_order: edit.sort_order }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "خطا");
      setEdit(null);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    }
  };

  const remove = async (id: number) => {
    if (!confirm("حذف این پرسش؟")) return;
    try {
      await apiDelete(`/api/admin/faqs/${id}`);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    }
  };

  return (
    <div className="space-y-5">
      <section className={`${card} p-5`}>
        <h2 className="mb-1 flex items-center gap-2 text-[16px] font-semibold text-white">
          <span className="text-admin-gold"><FileIcon size={20} /></span>
          افزودن پرسش متداول
        </h2>
        <p className="text-[13px] text-text-secondary">پرسش‌هایی که در صفحه سوالات پرتکرار نمایش داده می‌شوند.</p>
        <form onSubmit={create} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_140px] gap-4">
            <label className="block">
              <span className={label}>سوال *</span>
              <input
                required
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                placeholder="سوال خود را وارد کنید"
                className={field}
              />
            </label>
            <label className="block">
              <span className={label}>ترتیب نمایش</span>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className={`${field} text-left`}
                dir="ltr"
              />
            </label>
          </div>
          <label className="block">
            <span className={label}>پاسخ *</span>
            <textarea
              required
              rows={3}
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              placeholder="پاسخ خود را وارد کنید"
              className={area}
            />
          </label>
          {error && <p role="alert" className="text-[13px] text-admin-danger">{error}</p>}
          <button type="submit" disabled={saving} className={goldBtn}>
            {saving ? "در حال ذخیره…" : "افزودن پرسش"}
          </button>
        </form>
      </section>

      <section className={`${card} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-admin-line px-5 py-3">
          <h2 className="text-[16px] font-semibold text-white">پرسش‌های ثبت‌شده</h2>
          <span className="text-[12px] text-text-tertiary">{list.length.toLocaleString("fa-IR")} مورد</span>
        </div>
        <div className="divide-y divide-admin-line">
          {list.map((f) => (
            <div key={f.id} className="p-5">
              {edit?.id === f.id ? (
                <div className="space-y-3">
                  <input value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} className={field} />
                  <textarea rows={3} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} className={area} />
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={edit.sort_order}
                      onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })}
                      className={`${field} w-[140px] text-left`}
                      dir="ltr"
                    />
                    <button type="button" onClick={saveEdit} className={goldBtn}>ذخیره</button>
                    <button type="button" onClick={() => setEdit(null)} className={outlineBtn}>لغو</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 text-right">
                    <p className="text-[15px] font-medium text-white">{f.question}</p>
                    <p className="mt-1 line-clamp-2 whitespace-pre-line text-[13px] leading-5 text-text-secondary">{f.answer}</p>
                    <p className="mt-2 text-[12px] text-text-tertiary">ترتیب: {f.sort_order.toLocaleString("fa-IR")}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" onClick={() => setEdit(f)} aria-label="ویرایش" className={iconBtn}>
                      <PencilIcon size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(f.id)}
                      aria-label="حذف"
                      className="grid h-8 w-8 place-items-center rounded-[7px] bg-[#242424] text-admin-danger hover:bg-[#3a2222] transition-colors"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {list.length === 0 && (
            <p className="py-14 text-center text-[13px] text-text-tertiary">هیچ پرسشی ثبت نشده است.</p>
          )}
        </div>
      </section>
    </div>
  );
}

const CONTENT_FIELDS: { key: string; label: string; hint?: string; multiline?: boolean }[] = [
  { key: "hero_title", label: "عنوان هیرو" },
  { key: "hero_subtitle", label: "زیرعنوان هیرو" },
  { key: "about_short", label: "متن کوتاه درباره", multiline: true },
  { key: "about_long", label: "متن بلند درباره", multiline: true },
  { key: "newsletter_description", label: "توضیحات خبرنامه" },
];

function ContentPanel() {
  const [data, setData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    apiGet<Record<string, string>>("/api/admin/content")
      .then((d) => setData(d ?? {}))
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await apiPut("/api/admin/content", data);
      setMessage({ ok: true, text: "تغییرات با موفقیت ذخیره شد." });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "خطا در ذخیره" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={`${card} p-5`}>
      <h2 className="mb-1 flex items-center gap-2 text-[16px] font-semibold text-white">
        <span className="text-admin-gold"><FileIcon size={20} /></span>
        متن‌های ثابت سایت
      </h2>
      <p className="text-[13px] text-text-secondary">
        عنوان‌ها و توضیحات صفحات عمومی که در وب‌سایت نمایش داده می‌شوند.
      </p>

      <div className="mt-5 space-y-4">
        {CONTENT_FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className={label}>{f.label}</span>
            {f.multiline ? (
              <textarea
                rows={4}
                value={data[f.key] ?? ""}
                onChange={(e) => setData({ ...data, [f.key]: e.target.value })}
                className={area}
              />
            ) : (
              <input
                value={data[f.key] ?? ""}
                onChange={(e) => setData({ ...data, [f.key]: e.target.value })}
                className={field}
              />
            )}
          </label>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4">
        <button type="button" onClick={save} disabled={saving} className={goldBtn}>
          {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
        </button>
        {message && (
          <p role="status" className={`text-[13px] ${message.ok ? "text-admin-ok" : "text-admin-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
    </section>
  );
}

export function SiteSettings() {
  const params = useSearchParams();
  const tab = params.get("tab") ?? "categories";
  const active = TABS.some((t) => t.key === tab) ? tab : "categories";

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="text-right">
          <h1 className="flex items-center gap-2 text-[30px] leading-[38px] font-semibold text-white">
            تنظیمات سایت
            <SlidersIcon size={30} className="text-admin-gold" />
          </h1>
          <p className="mt-1 text-[14px] text-text-secondary">
            مدیریت دسته‌ها، تگ‌ها، پرسش‌های متداول و محتوای صفحات سایت
          </p>
        </div>
      </header>

      <nav className="flex flex-wrap items-center gap-2" aria-label="بخش‌های تنظیمات سایت">
        {TABS.map((t) => {
          const isActive = t.key === active;
          return (
            <Link
              key={t.key}
              href={`/admin/site-settings?tab=${t.key}`}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex h-[48px] min-w-[180px] items-center justify-center rounded-[8px] px-5 text-[16px] transition-colors ${
                isActive
                  ? "bg-admin-gold font-medium text-[#0a0a0a]"
                  : "bg-admin-card text-white hover:border-admin-gold/60 border border-admin-line"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {active === "categories" && (
        <TaxonomyPanel
          kind="category"
          title="دسته‌ها"
          hint="دسته‌ها برای سازماندهی مقالات و پادکست‌ها استفاده می‌شوند."
          endpoint="categories"
        />
      )}
      {active === "tags" && (
        <TaxonomyPanel
          kind="tag"
          title="تگ‌ها"
          hint="تگ‌ها برای دسته‌بندی دقیق‌تر و جست‌وجو در محتوا استفاده می‌شوند."
          endpoint="tags"
        />
      )}
      {active === "faqs" && <FaqPanel />}
      {active === "content" && <ContentPanel />}
    </div>
  );
}
