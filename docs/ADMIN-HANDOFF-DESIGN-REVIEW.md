# Admin Panel Handoff — Design Review / یادداشت برای طراح UI/UX

**Date:** 2026-12-22 · **Figma file:** `Silent Shift Clone` · **Handoff section:** `247:5675` (`Admin Panel Handoff`, 17 frames)

## TL;DR / خلاصه
The new admin handoff **omits four admin screens that exist and work in the product**: **دسته‌ها (Categories), تگ‌ها (Tags), پرسش‌های متداول (FAQs), محتوای صفحات (Site Content)**. They have **no frames** anywhere in the Figma file and **no sidebar entries** in the new design. We double-checked both pages of the file before writing this report.

Please confirm which is intended:
1. **They were deliberately cut from the admin product** → we will remove their sidebar links (routes/APIs can stay for internal use), or
2. **The handoff is scoped and their designs are coming later** → please add frames for the four screens (plus Subscribers / Backup if still in scope) so the final implementation is an exact copy of the design.

Until you answer, we **kept all four links visible** in the sidebar so no working admin page becomes unreachable. That was the only intentional sidebar deviation from the frame.

**Update (2026-12-22):** at the product owner's request, the four screens were merged into a single new sidebar item **«تنظیمات سایت»** below «پیام‌های تماس» (with a sliders icon), with all four redesigned in the new design system as sub-tabs. The old four URLs now redirect to `/admin/site-settings?tab=...`.

---

## Double-check evidence (what we actually verified)

| Check | Result |
|---|---|
| Figma pages in file | 2: `Main UI` (`0:1`), `UI KIt` (`1:5766`) |
| Admin handoff sections in `Main UI` | **1** — `247:5675` (`Admin Panel Handoff`), 17 frames |
| Admin frames in `UI KIt` | **0** (only public-site components, icons, UX writing) |
| Frames for Categories / Tags / FAQs / Content | **0** |
| Sidebar instance children (`247:5676` → `Sidebar` → `Main Navigation` → `Content children`) | exactly **2**: «مقالات», «پادکست‌ها» |
| Other sidebar entries | «داشبورد»; «پیام‌های تماس» (badge); utilities «تنظیمات حساب», «مشاهده وب‌سایت»; account «برزو ذاکری / مدیر سایت» + logout |

### Complete frame list in `247:5675` (17)
Dashboard (`247:5676`) · Dashboard + notifications 1 (`247:5719`) · Dashboard + notifications 2 (`247:5763`) · Login (`247:5807`) · Articles (`247:5828`) · Create Article (`247:5891`) · Create Article empty (`247:6011`) · Edit Article published (`247:6120`) · Podcasts (`247:6239`) · Create Podcast empty (`247:6304`) · Create Podcast filled (`247:6422`) · Edit Podcast published (`247:6545`) · Contact Inbox list (`247:6670`) · Contact Inbox + detail drawer (`247:6754`) · Account Settings filled (`247:6873`) · Account Settings empty (`247:6946`) · Notification Popover preview (`247:7019`).

## Product routes vs design coverage

| Admin route | In product | Frame in `247:5675` |
|---|---|---|
| `/admin` Dashboard | yes | ✅ `247:5676` |
| `/admin/login` Login | yes | ✅ `247:5807` |
| `/admin/articles` + new + `[id]` | yes | ✅ `247:5828`, `5891`, `6011`, `6120` |
| `/admin/podcasts` + new + `[id]` | yes | ✅ `247:6239`, `6304`, `6422`, `6545` |
| `/admin/messages` Contact Inbox | yes | ✅ `247:6670`, `6754` |
| `/admin/settings` Account Settings | yes | ✅ `247:6873`, `6946` |
| `/admin/categories` دسته‌ها | yes | ❌ missing |
| `/admin/tags` تگ‌ها | yes | ❌ missing |
| `/admin/faqs` پرسش‌های متداول | yes | ❌ missing |
| `/admin/content` محتوای صفحات | yes | ❌ missing |
| Newsletter subscribers / DB backup | yes (API) | ❌ missing |

## Other design ↔ product decisions worth a designer's eye
1. **Login field**: frame says «ایمیل» with an envelope icon and «بازیابی رمز؟», but authentication is username + password. We kept «نام کاربری» + person icon and omitted the recovery link (no such feature). Confirm if you want the email wording anyway.
2. **«نمایش در صفحه اصلی» toggle** in the Article and Podcast editors: drawn in the frame, but there is no `featured` field in the DB/API — rendered only, not persisted. Do you want featured-on-homepage in scope?
3. **Sample numbers** in the frames (۲۸ articles, ۲۴ podcasts, ۲۱ messages, badge ۳) are mock values; the implementation shows real DB counts. Demo seed data reproduces design-level density for QA.
4. **Sidebar extra links**: the 4 missing pages are currently visible under «مدیریت محتوا» in the app, so that menu has 6 children instead of the frame's 2. This is the only visible chrome deviation; all measured sizes/colours/spacing of the shared sidebar and header match.

## What we need back
- A yes/no on **cut vs design-later** for the 4 pages, and
- If design-later: frames for their list/create/edit states (and whether Subscribers/Backup belong in the new admin at all).

Then we can make the sidebar an exact 1:1 copy of `247:5675`.
