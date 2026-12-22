import { redirect } from "next/navigation";

export default function LegacyContent() {
  redirect("/admin/site-settings?tab=content");
}
