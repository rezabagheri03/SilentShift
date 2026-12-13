"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton({
  className = "text-text-secondary hover:text-brand transition-colors",
  label = "خروج",
}: {
  className?: string;
  label?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.replace("/admin/login");
      }}
      className={className}
      aria-label="خروج"
      title="خروج"
    >
      {label}
    </button>
  );
}
