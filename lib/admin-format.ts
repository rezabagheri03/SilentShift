// Formatting helpers for the admin panel (Persian digits + Jalali dates).
export const faNum = (n: number) => n.toLocaleString("fa-IR");

const toDate = (iso: string) => new Date(iso.includes("T") ? iso : iso.replace(" ", "T"));

export function faDate(iso: string | null): string {
  if (!iso) return "—";
  return toDate(iso).toLocaleDateString("fa-IR", { day: "numeric", month: "long", year: "numeric" });
}

export function faDateShort(iso: string | null): string {
  if (!iso) return "—";
  return toDate(iso).toLocaleDateString("fa-IR", { day: "numeric", month: "long" });
}

/** ۱۴۰۵/۰۹/۱۵ — compact table dates */
export function faDateNumeric(iso: string | null): string {
  if (!iso) return "—";
  return toDate(iso).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function faTime(iso: string | null): string {
  if (!iso) return "—";
  return toDate(iso).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
}

export function faDateTime(iso: string | null): string {
  if (!iso) return "—";
  return `${faDate(iso)}، ساعت ${faTime(iso)}`;
}

/** امروز ۱۴:۳۰ / دیروز ۱۸:۴۵ / ۱۰ آذر */
export function faRelative(iso: string): string {
  const d = toDate(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (d.getTime() >= startOfToday) return `امروز ${faTime(iso)}`;
  if (d.getTime() >= startOfToday - 24 * 60 * 60 * 1000) return `دیروز ${faTime(iso)}`;
  return faDateShort(iso);
}

/** ISO → value for <input type="date"> / <input type="time"> */
export function isoToDateInput(iso: string | null): string {
  if (!iso) return "";
  const d = toDate(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoToTimeInput(iso: string | null): string {
  if (!iso) return "";
  const d = toDate(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
