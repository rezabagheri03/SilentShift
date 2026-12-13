import { ok, fail } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Called when the admin opens the messages page. */
export async function POST() {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);
  db.prepare("UPDATE contact_messages SET is_read = 1 WHERE is_read = 0").run();
  return ok({ read: true });
}
