"use client";

import { cn } from "@/lib/utils";

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { value: T; label: React.ReactNode; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn("no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-white/8 bg-ink-850/80 p-1", className)} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm transition",
            value === t.value ? "bg-cream text-ink-950" : "text-mist hover:text-cream",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={cn("rounded-full px-1.5 text-[10px]", value === t.value ? "bg-ink-950/10" : "bg-white/10")}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/** Pill-style filter chips (single select). */
export function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-1.5 text-sm transition",
            value === o ? "border-coral-400 bg-coral-500/15 text-coral-300" : "border-white/10 text-mist hover:border-white/25 hover:text-cream",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
