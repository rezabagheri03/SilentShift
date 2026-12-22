import { ok, fail } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteContactMessage } from "@/lib/repos/contact";

export const dynamic = "force-dynamic";

/** DELETE /api/admin/messages/:id — erase a contact message (audit T14). */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return fail("شناسه نامعتبر است", 400);
  if (!deleteContactMessage(id)) return fail("پیام پیدا نشد", 404);
  return ok({ deleted: true, id });
}

/** PATCH /api/admin/messages/:id — set a message's read state. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await isAdmin();
  if (!session) return fail("Unauthorized", 401);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return fail("شناسه نامعتبر است", 400);

  let body: { is_read?: unknown };
  try {
    body = (await req.json()) as { is_read?: unknown };
  } catch {
    return fail("بدنه درخواست نامعتبر است", 400);
  }
  const isRead =
    body.is_read === true || body.is_read === 1
      ? 1
      : body.is_read === false || body.is_read === 0
        ? 0
        : null;
  if (isRead === null) return fail("وضعیت خوانده‌شدن نامعتبر است", 400);

  db.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(isRead, id);
  const message = db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(id);
  if (!message) return fail("پیام پیدا نشد", 404);
  return ok({ updated: true, id, is_read: isRead, message });
}
