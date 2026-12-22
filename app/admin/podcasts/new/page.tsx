"use client";

import { useRouter } from "next/navigation";
import { PodcastForm } from "@/components/admin/PodcastForm";
import type { Podcast } from "@/lib/types";

export default function NewPodcastPage() {
  const router = useRouter();
  return <PodcastForm onSaved={(p: Podcast) => router.push(`/admin/podcasts/${p.id}`)} />;
}
