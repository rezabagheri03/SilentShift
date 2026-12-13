"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api-client";
import type { Tag } from "@/lib/types";

type Props = {
  value: number[];
  onChange: (ids: number[]) => void;
  hideLabel?: boolean;
};

export function TagSelector({ value, onChange, hideLabel = false }: Props) {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    apiGet<Tag[]>("/api/tags").then(setTags).catch(() => {});
  }, []);

  const toggle = (id: number) => {
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  };

  return (
    <label className="block">
      {!hideLabel && <span className="text-d-body-sm text-text-secondary mb-1.5 block">تگ‌ها</span>}
      <div className={`flex flex-wrap gap-2 ${hideLabel ? "" : ""}`}>
        {tags.length === 0 && (
          <span className="text-d-body-sm text-text-tertiary">هیچ تگی هنوز تعریف نشده.</span>
        )}
        {tags.map((t) => {
          const on = value.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              className={`px-3 py-2 rounded-lg text-[13px] border transition-colors ${
                on
                  ? "bg-admin-goldSoft border-admin-gold text-admin-gold"
                  : "bg-admin-cardAlt border-admin-line text-white hover:border-admin-gold hover:text-admin-gold"
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>
    </label>
  );
}
