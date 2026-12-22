import { Suspense } from "react";
import { SiteSettings } from "@/components/admin/SiteSettings";

export const dynamic = "force-dynamic";

export default function AdminSiteSettingsPage() {
  return (
    <Suspense fallback={null}>
      <SiteSettings />
    </Suspense>
  );
}
