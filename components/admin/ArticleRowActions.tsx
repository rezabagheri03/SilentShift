"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiDelete } from "@/lib/api-client";
import { DotsIcon, PencilIcon, CopyIcon, TrashIcon } from "@/components/admin/icons";

export function ArticleRowActions({ id, slug }: { id: number; slug: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const remove = async () => {
    if (!confirm("این مقاله حذف شود؟ این کار قابل بازگشت نیست.")) return;
    setBusy(true);
    try {
      await apiDelete(`/api/admin/articles/${id}`);
      setOpen(false);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در حذف");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(slug).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center justify-start gap-2" ref={ref}>
      <Link
        href={`/admin/articles/${id}`}
        aria-label="ویرایش مقاله"
        className="w-8 h-8 grid place-items-center rounded-[7px] text-white hover:bg-[#242424] hover:text-admin-gold transition-colors"
      >
        <PencilIcon size={20} />
      </Link>

      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "کپی شد" : "کپی شناسه"}
        className="w-8 h-8 grid place-items-center rounded-[7px] text-white hover:bg-[#242424] hover:text-admin-gold transition-colors"
      >
        <CopyIcon size={20} />
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="عملیات بیشتر"
          className="w-8 h-8 grid place-items-center rounded-[7px] bg-[#242424] text-white hover:text-admin-gold transition-colors"
        >
          <DotsIcon size={20} />
        </button>
        {open && (
          <div className="absolute top-full mt-1 left-0 z-30 w-40 rounded-lg border border-admin-line bg-admin-card shadow-xl p-1">
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-[13px] text-admin-danger hover:bg-[#2a1616] disabled:opacity-50"
            >
              <TrashIcon size={15} />
              حذف مقاله
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
