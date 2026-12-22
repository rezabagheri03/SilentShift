import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ok, fail } from "@/lib/http";
import type { AdminProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

const PROFILE_COLUMNS =
  "username, first_name, last_name, email, avatar_url, notify_panel, notify_newsletter, last_login_at";

function getProfile(id: number) {
  return db
    .prepare(`SELECT ${PROFILE_COLUMNS} FROM admins WHERE id = ?`)
    .get(id) as Omit<AdminProfile, "id"> | undefined;
}

const Body = z.object({
  first_name: z.string().trim().min(1, "نام الزامی است").max(100).optional(),
  last_name: z.string().trim().min(1, "نام خانوادگی الزامی است").max(100).optional(),
  email: z.string().trim().email("ایمیل معتبر نیست").max(200).optional(),
  avatar_url: z
    .string()
    .trim()
    .regex(/^\/uploads\/covers\/[a-zA-Z0-9._-]+$/, "تصویر نامعتبر است")
    .nullable()
    .optional(),
  notify_panel: z.union([z.boolean(), z.literal(0), z.literal(1)]).optional(),
  notify_newsletter: z.union([z.boolean(), z.literal(0), z.literal(1)]).optional(),
  current_password: z.string().optional(),
  new_password: z.string().min(12, "رمز عبور جدید باید حداقل ۱۲ کاراکتر باشد").optional(),
});

export async function GET() {
  const session = await isAdmin();
  if (!session) return fail("احراز هویت ناموفق", 401);
  const profile = getProfile(session.uid);
  if (!profile) return fail("حساب یافت نشد", 404);
  return ok(profile);
}

export async function PATCH(req: Request) {
  const session = await isAdmin();
  if (!session) return fail("احراز هویت ناموفق", 401);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return fail("درخواست نامعتبر است", 400);
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "ورودی نامعتبر است", 400);

  const d = parsed.data;
  const sets: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    sets.push(`${column} = ?`);
    values.push(value);
  };

  if (d.first_name !== undefined) add("first_name", d.first_name);
  if (d.last_name !== undefined) add("last_name", d.last_name);
  if (d.email !== undefined) add("email", d.email);
  if (d.avatar_url !== undefined) add("avatar_url", d.avatar_url);
  if (d.notify_panel !== undefined) add("notify_panel", Number(d.notify_panel));
  if (d.notify_newsletter !== undefined) add("notify_newsletter", Number(d.notify_newsletter));

  if (d.new_password !== undefined) {
    if (!d.current_password) return fail("رمز عبور فعلی الزامی است", 400);
    const row = db
      .prepare("SELECT password_hash FROM admins WHERE id = ?")
      .get(session.uid) as { password_hash: string } | undefined;
    if (!row) return fail("حساب یافت نشد", 404);
    const bcrypt = (await import("bcryptjs")).default;
    if (!(await bcrypt.compare(d.current_password, row.password_hash)))
      return fail("رمز عبور فعلی اشتباه است", 400);
    add("password_hash", await bcrypt.hash(d.new_password, 12));
  }

  if (sets.length > 0) {
    db.prepare(`UPDATE admins SET ${sets.join(", ")} WHERE id = ?`).run(...values, session.uid);
  }
  return ok(getProfile(session.uid));
}
