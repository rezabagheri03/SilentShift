import { CalendarIcon, CheckCircleIcon, FileIcon } from "@/components/admin/icons";

const MAP = {
  published: { label: "منتشرشده", cls: "bg-admin-okBg text-admin-ok", icon: <CheckCircleIcon size={16} /> },
  draft: { label: "پیش‌نویس", cls: "bg-[#303030] text-[#d4d4d8]", icon: <FileIcon size={16} /> },
  scheduled: { label: "زمان‌بندی‌شده", cls: "bg-admin-infoBg text-admin-info", icon: <CalendarIcon size={16} /> },
} as const;

export type StatusKey = keyof typeof MAP;

export function statusLabel(status: string): string {
  return MAP[status as StatusKey]?.label ?? status;
}

export function ArticleStatusPill({ status }: { status: string }) {
  const s = MAP[status as StatusKey] ?? MAP.draft;
  return (
    <span className={`inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[16px] px-2 text-[12px] leading-4 ${s.cls}`}>
      {s.icon}
      {s.label}
    </span>
  );
}
