import { getSession } from "@/lib/auth";
import { ok } from "@/lib/http";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSession();
  const row = s
    ? (db.prepare("SELECT first_name, last_name FROM admins WHERE id = ?").get(s.uid) as
        | { first_name: string | null; last_name: string | null }
        | undefined)
    : undefined;
  const displayName = [row?.first_name, row?.last_name].filter(Boolean).join(" ").trim();
  return ok({ authenticated: !!s, username: s?.sub ?? null, displayName: displayName || null });
}
