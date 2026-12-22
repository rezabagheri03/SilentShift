"use client";

import { useEffect, useRef, useState } from "react";
import type { ContactMessage } from "@/lib/types";
import { faDateNumeric, faNum, faTime } from "@/lib/admin-format";

type Props = {
  message: ContactMessage;
  position: number;
  total: number;
  busy: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleRead: (message: ContactMessage) => void;
  onDelete: (message: ContactMessage) => void;
};

function MailIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="4" width="22" height="17" rx="2" />
      <path d="m2 7 11 8 11-8" />
    </svg>
  );
}

function ChevronIcon({ dir, size = 18 }: { dir: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M11 4 6 9l5 5" : "M7 4l5 5-5 5"} />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
      <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="14" cy="9" r="4.5" />
      <path d="M5 24c0-5 4-8 9-8s9 3 9 8" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="6" width="9" height="9" rx="1.5" />
      <path d="M12 6V4.5A1.5 1.5 0 0 0 10.5 3h-6A1.5 1.5 0 0 0 3 4.5v6A1.5 1.5 0 0 0 4.5 12H6" />
    </svg>
  );
}

function CheckIcon({ color = "#8cc89f", size = 14 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3 7.5 2.5 2.5L11 4.5" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 4.5h13M6.5 4.5V3h5v1.5M4 4.5l.8 11h8.4l.8-11M7.2 7.5v5M10.8 7.5v5" />
    </svg>
  );
}

const iconBtn =
  "grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border border-[#262626] bg-[#171717] text-white transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold disabled:opacity-40";

export default function MessageDetailDrawer({
  message,
  position,
  total,
  busy,
  onClose,
  onPrev,
  onNext,
  onToggleRead,
  onDelete,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => setCopied(false), [message.id]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(message.email);
      setCopied(true);
    } catch {
      // Clipboard may be unavailable on insecure origins; ignore.
    }
  }

  return (
    <div className="fixed inset-0 z-40" role="presentation" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="جزئیات پیام"
        onClick={(e) => e.stopPropagation()}
        className="absolute left-0 top-[72px] flex h-[884px] max-h-[calc(100vh-72px)] w-full max-w-[460px] flex-col rounded-[12px] border border-[#383838] bg-[#171717] shadow-[0_16px_48px_rgba(0,0,0,0.6)] max-lg:top-0 max-lg:h-screen max-lg:max-h-screen"
      >
        <header className="flex h-[65px] shrink-0 items-center gap-2 border-b border-[#262626] px-5">
          <div className="flex items-center gap-2">
            <span className="text-admin-gold">
              <MailIcon size={26} />
            </span>
            <h2 className="text-[20px] leading-7 font-medium text-white">جزئیات پیام</h2>
          </div>
          <span className="flex-1" />
          <button type="button" onClick={onNext} disabled={busy || position >= total} aria-label="پیام بعدی" className={iconBtn}>
            <ChevronIcon dir="right" />
          </button>
          <span className="whitespace-nowrap text-[12px] leading-4 text-white">
            پیام {faNum(position)} از {faNum(total)}
          </span>
          <button type="button" onClick={onPrev} disabled={busy || position <= 1} aria-label="پیام قبلی" className={iconBtn}>
            <ChevronIcon dir="left" />
          </button>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="بستن جزئیات پیام" className={iconBtn}>
            <CloseIcon />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#292929] text-white">
              <UserIcon />
            </span>
            <div className="min-w-0 flex-1 text-right">
              <p className="truncate text-[20px] leading-7 font-medium text-white">{message.name}</p>
              <div className="mt-1 flex items-center justify-end gap-1">
                <span dir="ltr" className="truncate text-[12px] leading-4 text-[#a1a1aa]">
                  {message.email}
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="کپی کردن ایمیل"
                  title={copied ? "کپی شد" : "کپی ایمیل"}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-[8px] border border-[#262626] bg-[#171717] text-[#a1a1aa] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold"
                >
                  <CopyIcon />
                </button>
              </div>
            </div>
            <div className="flex w-[175px] shrink-0 flex-col items-start gap-1">
              <span
                className={`inline-flex h-[30px] items-center gap-1 rounded-[15px] px-2 text-[12px] leading-4 ${
                  message.is_read ? "bg-[#25282b] text-white" : "bg-[#302719] text-admin-gold"
                }`}
              >
                {message.is_read ? <CheckIcon /> : <span className="h-[7px] w-[7px] rounded-full bg-admin-gold" aria-hidden />}
                {message.is_read ? "خوانده‌شده" : "خوانده‌نشده"}
              </span>
              <p className="w-full text-left text-[12px] leading-4 text-[#a1a1aa]">
                تاریخ دریافت: {faDateNumeric(message.created_at)} — {faTime(message.created_at)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1 rounded-[10px] border border-[#776331] bg-[#201d17] p-4 text-right">
            <span className="text-[14px] leading-[22px] text-[#a1a1aa]">موضوع</span>
            <p className="text-[20px] leading-7 font-medium text-white break-words">{message.subject || "بدون موضوع"}</p>
          </div>

          <div className="flex flex-col gap-3 rounded-[10px] border border-[#383838] bg-[#1b1b1b] p-4 text-right">
            <h3 className="text-[16px] leading-6 font-medium text-white">متن پیام</h3>
            <p className="whitespace-pre-line text-[16px] leading-7 text-white break-words">{message.message}</p>
          </div>
        </div>

        <footer className="flex h-[76px] shrink-0 items-center gap-2 border-t border-[#262626] px-5">
          <button
            type="button"
            onClick={() => onToggleRead(message)}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border border-admin-gold bg-[#302719] px-3 text-[14px] leading-5 text-white transition-colors hover:bg-[#3d3220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold disabled:opacity-40"
          >
            <CheckIcon color="#c9a84c" size={18} />
            {message.is_read ? "علامت‌گذاری به عنوان خوانده‌نشده" : "علامت‌گذاری به عنوان خوانده‌شده"}
          </button>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => onDelete(message)}
            disabled={busy}
            aria-label="حذف پیام"
            title="حذف پیام"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border border-[#a34949] bg-[#171717] text-[#f0a5a5] transition-colors hover:bg-[#2b1b1b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-gold disabled:opacity-40"
          >
            <TrashIcon />
          </button>
        </footer>
      </section>
    </div>
  );
}
