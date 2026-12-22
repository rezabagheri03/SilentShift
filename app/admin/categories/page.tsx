import { redirect } from "next/navigation";

export default function LegacyCategories() {
  redirect("/admin/site-settings?tab=categories");
}
