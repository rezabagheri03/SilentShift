import { redirect } from "next/navigation";

export default function LegacyTags() {
  redirect("/admin/site-settings?tab=tags");
}
