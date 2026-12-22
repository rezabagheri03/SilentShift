"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ExternalLinkIcon } from "@/components/ui/Icons";
import { UserIcon, LockIcon } from "@/components/admin/icons";
import { safeAdminRedirect } from "@/lib/security";

// Figma: Admin — Login / Desktop RTL (237:4560). Card 576, inputs 48, buttons 54.
// Button labels render 19px because that Figma instance is scaled ~1.2× (node says 16).
const inputClass =
  "w-full h-[48px] bg-[#1b1b1d] border border-[#38383b] rounded-[10px] pl-4 pr-[52px] text-[16px] font-medium text-white placeholder:text-[#a1a1aa] placeholder:font-medium outline-none focus:border-admin-gold transition-colors";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "خطا");
      router.replace(safeAdminRedirect(params.get("from")));
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-5">
      <div className="w-full max-w-[576px] bg-[#171717] border border-[#343437] rounded-[20px] p-6 sm:p-10 flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <Image
            src="/Logo.svg"
            alt="Silent Shift"
            width={70}
            height={71}
            priority
            className="h-[71px] w-[70px] object-contain"
          />
          <p className="text-[30px] leading-[38px] font-semibold text-white">SILENT SHIFT</p>
          <p className="text-[20px] leading-[28px] font-medium text-[#a1a1aa]">پنل مدیریت</p>
        </div>

        <div className="h-px w-full bg-[#262626]" />

        <div className="w-full text-right">
          <h1 className="text-[24px] leading-[34px] sm:text-[30px] sm:leading-[42px] font-semibold text-white">
            ورود به پنل مدیریت
          </h1>
          <p className="mt-1 text-[14px] leading-[22px] text-[#a1a1aa]">
            لطفاً برای دسترسی به پنل، با حساب مدیریتی خود وارد شوید.
          </p>
        </div>

        <form onSubmit={onSubmit} className="w-full flex flex-col gap-6">
          <div className="flex flex-col gap-6 w-full">
            <label className="block w-full">
              <span className="block text-[16px] leading-[25px] font-medium text-white">نام کاربری</span>
              <span className="relative block mt-2">
                <input
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className={inputClass}
                  placeholder="نام کاربری خود را وارد کنید"
                  autoComplete="username"
                />
                <UserIcon size={24} className="absolute right-3 top-1/2 -translate-y-1/2 text-white" />
              </span>
            </label>

            <label className="block w-full">
              <span className="block text-[16px] leading-[25px] font-medium text-white">رمز عبور</span>
              <span className="relative block mt-2">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputClass}
                  placeholder="رمز عبور خود را وارد کنید"
                  autoComplete="current-password"
                />
                <LockIcon size={24} className="absolute right-3 top-1/2 -translate-y-1/2 text-white" />
              </span>
            </label>
          </div>

          <div className="w-full h-[30px] flex items-center">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="peer sr-only"
              />
              <span className="w-[22px] h-[22px] rounded-[4px] border border-[#d4d4d8] grid place-items-center peer-checked:bg-admin-gold peer-checked:border-admin-gold peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#171717] [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 transition-colors">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    d="M2 6.5 4.5 9 10 3.5"
                    stroke="#0a0a0a"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[16px] leading-[24px] font-medium text-white">نمایش رمز</span>
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="text-[13px] text-admin-danger bg-[#2a1616] border border-[#4a2626] rounded-lg px-3 py-2"
            >
              {error}
            </p>
          )}

          <div className="w-full flex flex-col gap-4">
            <button
              type="submit"
              disabled={loading}
              className="h-[54px] w-full rounded-[10px] bg-admin-gold text-[19px] font-medium text-black transition-colors hover:bg-admin-goldHover disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
            >
              {loading ? (
                <span
                  className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
                  aria-hidden
                />
              ) : (
                "ورود به پنل"
              )}
            </button>

            <Link
              href="/"
              className="h-[54px] w-full rounded-[10px] border border-[#5c5c5e] flex items-center justify-center gap-3 text-[19px] font-medium text-white transition-colors hover:border-admin-gold hover:text-admin-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
            >
              <ExternalLinkIcon size={22} />
              بازگشت به وب‌سایت
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
