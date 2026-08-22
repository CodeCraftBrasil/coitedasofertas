"use client";

import { ALL_CATEGORY_LOOK, CATEGORY_LOOK, type Category } from "@/lib/categories";

export function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  const look = label === "Todas" ? ALL_CATEGORY_LOOK : CATEGORY_LOOK[label as Category] || CATEGORY_LOOK.Outros;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ "--chip": look.tint } as React.CSSProperties}
      className={`chip whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
        active ? "chip-active text-white" : "border border-ink/10 bg-white text-ink"
      }`}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={active ? { background: `linear-gradient(135deg, ${look.tint}, #ffb300)` } : undefined}
      />
      <span className="relative z-10">
        {look.emoji} {label}
      </span>
    </button>
  );
}
