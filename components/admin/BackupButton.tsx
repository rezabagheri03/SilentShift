"use client";

import { useState } from "react";
import { DownloadIcon } from "@/components/ui/Icons";

export function BackupButton() {
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) throw new Error("خطا در دریافت پشتیبان");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const iso = new Date().toISOString().split("T")[0];
      a.download = `silent-shift-backup-${iso}.db`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={download}
      disabled={busy}
      className="flex items-center gap-3 w-full h-[46px] px-3 rounded-lg text-[14px] text-white hover:bg-admin-cardAlt transition-colors disabled:opacity-50"
    >
      <span className="text-text-secondary">
        <DownloadIcon size={18} />
      </span>
      <span className="flex-1 text-right">{busy ? "در حال آماده‌سازی…" : "پشتیبان‌گیری"}</span>
    </button>
  );
}
