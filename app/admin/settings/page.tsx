"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminProfile } from "@/lib/types";
import {
  SettingsAvatarPlaceholder,
  SettingsBellIcon,
  SettingsCameraIcon,
  SettingsCheckIcon,
  SettingsEyeIcon,
  SettingsEyeOffIcon,
  SettingsGearIcon,
  SettingsInfoIcon,
  SettingsLockIcon,
  SettingsMailIcon,
  SettingsSlidersIcon,
  SettingsUploadIcon,
  SettingsUserIcon,
} from "@/components/admin/SettingsIcons";

type ProfileData = Omit<AdminProfile, "id">;

type FormState = {
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
  notify_panel: boolean;
  notify_newsletter: boolean;
};

const EMPTY_FORM: FormState = {
  first_name: "",
  last_name: "",
  email: "",
  avatar_url: null,
  notify_panel: true,
  notify_newsletter: false,
};

const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const fieldClass =
  "h-[44px] w-full rounded-md border border-[#424244] bg-[#1b1b1d] px-4 text-[14px] leading-5 text-white placeholder:text-[#a1a1aa] transition-colors focus:border-admin-gold focus:outline-none";
const labelClass = "block text-[14px] leading-5 text-white mb-[10px]";

function SectionHeading({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-[#302719] text-admin-gold">
        {icon}
      </span>
      <div className="flex-1 text-right">
        <h2 className="text-[20px] leading-7 font-medium text-white">{title}</h2>
        <p className="mt-1 text-[14px] leading-[22px] text-[#a1a1aa]">{description}</p>
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  visible,
  onToggle,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${fieldClass} pe-11`}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${visible ? "پنهان کردن" : "نمایش"} ${label}`}
          aria-pressed={visible}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1a1aa] transition-colors hover:text-white"
        >
          {visible ? <SettingsEyeOffIcon /> : <SettingsEyeIcon />}
        </button>
      </div>
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  icon,
  checked,
  onToggle,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex h-[58px] items-center gap-4 px-4">
      <span className="shrink-0 text-admin-gold">{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
        <p className="text-[14px] leading-[22px] text-white">{title}</p>
        <p className="text-[12px] leading-[20px] text-[#a1a1aa]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={`relative h-[26px] w-12 shrink-0 rounded-full transition-colors ${
          checked ? "bg-admin-gold" : "bg-[#424244]"
        }`}
      >
        <span
          className={`absolute top-[3px] h-5 w-5 rounded-full ${
            checked ? "left-[24px] bg-white" : "left-[4px] bg-[#bdbdc2]"
          }`}
        />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loaded, setLoaded] = useState(false);
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "خطا در بارگذاری تنظیمات");
      const d: ProfileData = json.data;
      setForm({
        first_name: d.first_name ?? "",
        last_name: d.last_name ?? "",
        email: d.email ?? "",
        avatar_url: d.avatar_url ?? null,
        notify_panel: Boolean(d.notify_panel),
        notify_newsletter: Boolean(d.notify_newsletter),
      });
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : "خطا در بارگذاری تنظیمات" });
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const anyPassword = Boolean(passwords.current || passwords.next || passwords.confirm);
  const passwordsValid =
    !anyPassword ||
    (passwords.current.length > 0 && passwords.next.length >= 12 && passwords.next === passwords.confirm);
  const canSave =
    loaded &&
    !saving &&
    !uploading &&
    Boolean(form.first_name.trim()) &&
    Boolean(form.last_name.trim()) &&
    EMAIL_RE.test(form.email.trim()) &&
    passwordsValid;

  const onAvatarFile = async (file: File) => {
    if (file.size > MAX_AVATAR_BYTES) {
      setStatus({ ok: false, text: "حجم تصویر باید حداکثر ۲ مگابایت باشد." });
      return;
    }
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setStatus({ ok: false, text: "فقط فرمت JPG یا PNG مجاز است." });
      return;
    }
    setUploading(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "cover");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "خطا در آپلود تصویر");
      const url: string = json.data.url;
      const save = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar_url: url }),
      });
      const saved = await save.json();
      if (!save.ok || !saved.ok) throw new Error(saved.error || "خطا در ذخیره تصویر");
      setForm((f) => ({ ...f, avatar_url: url }));
      setStatus({ ok: true, text: "تصویر پروفایل به‌روزرسانی شد." });
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : "خطا در آپلود تصویر" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setStatus(null);
    const payload: Record<string, unknown> = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      notify_panel: form.notify_panel,
      notify_newsletter: form.notify_newsletter,
    };
    if (anyPassword) {
      payload.current_password = passwords.current;
      payload.new_password = passwords.next;
    }
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "خطا در ذخیره تغییرات");
      const d: ProfileData = json.data;
      setForm({
        first_name: d.first_name ?? "",
        last_name: d.last_name ?? "",
        email: d.email ?? "",
        avatar_url: d.avatar_url ?? null,
        notify_panel: Boolean(d.notify_panel),
        notify_newsletter: Boolean(d.notify_newsletter),
      });
      setPasswords(EMPTY_PASSWORDS);
      setStatus({ ok: true, text: "تغییرات با موفقیت ذخیره شد." });
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "خطا در ذخیره تغییرات" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSave} className="-mt-2 flex flex-col gap-4 text-white">
      <header className="flex h-[66px] flex-col items-start gap-1">
        <div className="flex h-[42px] items-start gap-3">
          <span className="self-center text-admin-gold">
            <SettingsGearIcon />
          </span>
          <h1 className="text-[30px] leading-[38px] font-semibold text-white">تنظیمات حساب</h1>
        </div>
        <p className="text-[14px] leading-5 text-[#a1a1aa]">
          مدیریت اطلاعات حساب، رمز عبور و تنظیمات پایه.
        </p>
      </header>

      {/* information */}
      <section className="flex flex-col gap-4 rounded-[12px] border border-[#262626] bg-[#171717] p-5">
        <SectionHeading
          title="اطلاعات حساب"
          description="اطلاعات شخصی و نمایشی حساب شما در پنل مدیریت."
          icon={<SettingsUserIcon />}
        />

        <div className="flex flex-col gap-7 md:flex-row-reverse md:items-center">
          <div className="flex flex-col items-center gap-2 pb-[2px] pt-[2px] md:w-[260px] md:shrink-0">
            <div className="relative h-[132px] w-[132px]">
              <div className="flex h-[132px] w-[132px] items-center justify-center overflow-hidden rounded-full bg-[#292929]">
                {form.avatar_url?.startsWith("/uploads/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.avatar_url} alt="تصویر پروفایل" className="h-full w-full object-cover" />
                ) : (
                  <SettingsAvatarPlaceholder />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                aria-label="انتخاب تصویر"
                className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full border border-[#66666a] bg-[#202022] text-white transition-colors hover:border-admin-gold"
              >
                <SettingsCameraIcon />
              </button>
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex h-9 w-[172px] items-center justify-center gap-2 rounded-md border border-[#424244] px-3 text-[14px] leading-5 text-white transition-colors hover:border-admin-gold"
            >
              <SettingsUploadIcon />
              {uploading ? "در حال آپلود…" : "انتخاب تصویر"}
            </button>
            <p className="text-center text-[12px] leading-5 text-[#a1a1aa]">
              فرمت JPG یا PNG • حداکثر ۲ مگابایت
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              aria-label="فایل تصویر پروفایل"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onAvatarFile(file);
              }}
            />
          </div>

          <div className="hidden w-px self-stretch bg-[#262626] md:block" aria-hidden />

          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
              <div className="flex-1">
                <label htmlFor="settings-first-name" className={labelClass}>
                  نام *
                </label>
                <input
                  id="settings-first-name"
                  value={form.first_name}
                  onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                  placeholder="نام را وارد کنید"
                  required
                  className={fieldClass}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="settings-last-name" className={labelClass}>
                  نام خانوادگی *
                </label>
                <input
                  id="settings-last-name"
                  value={form.last_name}
                  onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                  placeholder="نام خانوادگی را وارد کنید"
                  required
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="settings-email" className={labelClass}>
                ایمیل *
              </label>
              <div className="relative">
                <input
                  id="settings-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@example.com"
                  required
                  className={`${fieldClass} ps-11`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#a1a1aa]">
                  <SettingsMailIcon />
                </span>
              </div>
            </div>

            <div className="flex min-h-9 items-center justify-start gap-2 rounded-md bg-[#222224] px-3 py-2">
              <span className="shrink-0 text-[#a1a1aa]">
                <SettingsInfoIcon />
              </span>
              <span className="text-[12px] leading-4 text-[#a1a1aa]">
                ایمیل برای دریافت پیام‌ها و اطلاع‌رسانی‌های سیستم استفاده می‌شود.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* password */}
      <section className="flex flex-col gap-4 rounded-[12px] border border-[#262626] bg-[#171717] p-5">
        <SectionHeading
          title="تغییر رمز عبور"
          description="برای افزایش امنیت حساب، رمز عبور خود را به‌روزرسانی کنید."
          icon={<SettingsLockIcon />}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6">
          <PasswordField
            id="settings-current-password"
            label="رمز عبور فعلی *"
            placeholder="رمز فعلی را وارد کنید"
            value={passwords.current}
            onChange={(v) => setPasswords((p) => ({ ...p, current: v }))}
            visible={showPasswords.current}
            onToggle={() => setShowPasswords((s) => ({ ...s, current: !s.current }))}
          />
          <PasswordField
            id="settings-new-password"
            label="رمز عبور جدید *"
            placeholder="رمز جدید را وارد کنید"
            value={passwords.next}
            onChange={(v) => setPasswords((p) => ({ ...p, next: v }))}
            visible={showPasswords.next}
            onToggle={() => setShowPasswords((s) => ({ ...s, next: !s.next }))}
          />
          <PasswordField
            id="settings-confirm-password"
            label="تکرار رمز عبور جدید *"
            placeholder="رمز جدید را تکرار کنید"
            value={passwords.confirm}
            onChange={(v) => setPasswords((p) => ({ ...p, confirm: v }))}
            visible={showPasswords.confirm}
            onToggle={() => setShowPasswords((s) => ({ ...s, confirm: !s.confirm }))}
          />
        </div>
      </section>

      {/* preferences */}
      <section className="flex flex-col gap-4 rounded-[12px] border border-[#262626] bg-[#171717] p-5">
        <SectionHeading
          title="تنظیمات پایه"
          description="برخی تنظیمات عمومی پنل مدیریت."
          icon={<SettingsSlidersIcon />}
        />
        <div className="overflow-hidden rounded-md border border-[#424244] bg-[#1b1b1d]">
          <PreferenceRow
            title="دریافت اعلان در پنل"
            description="نمایش اعلان برای پیام‌های جدید در نوار بالای پنل."
            icon={<SettingsBellIcon />}
            checked={form.notify_panel}
            onToggle={() => setForm((f) => ({ ...f, notify_panel: !f.notify_panel }))}
          />
          <div className="h-px bg-[#262626]" />
          <PreferenceRow
            title="دریافت خبرنامه داخلی"
            description="دریافت اطلاعیه‌ها و یادآوری‌های مربوط به فعالیت سایت."
            icon={<SettingsMailIcon size={24} />}
            checked={form.notify_newsletter}
            onToggle={() => setForm((f) => ({ ...f, notify_newsletter: !f.notify_newsletter }))}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={!canSave}
            className={`ms-auto flex h-11 w-[184px] items-center justify-center gap-2 rounded-md text-[16px] leading-6 font-medium transition-colors ${
              canSave
                ? "bg-admin-gold text-black hover:bg-admin-goldHover"
                : "cursor-not-allowed bg-[#30291a] text-[#8f8263]"
            }`}
          >
            {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
            <SettingsCheckIcon />
          </button>
          {status && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-2 text-[12px] leading-4 ${status.ok ? "text-admin-ok" : "text-admin-danger"}`}
            >
              {status.text}
            </p>
          )}
        </div>
      </section>
    </form>
  );
}
