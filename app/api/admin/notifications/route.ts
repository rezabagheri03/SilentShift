import { ok, fail } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);

  const messages = db
    .prepare(
      "SELECT id, name, subject, message, created_at, is_read FROM contact_messages ORDER BY created_at DESC LIMIT 5"
    )
    .all();
  const unread = (
    db.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE is_read = 0").get() as { n: number }
  ).n;

  return ok({ messages, unread });
}
