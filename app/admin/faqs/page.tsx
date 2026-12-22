import { redirect } from "next/navigation";

export default function LegacyFaqs() {
  redirect("/admin/site-settings?tab=faqs");
}
