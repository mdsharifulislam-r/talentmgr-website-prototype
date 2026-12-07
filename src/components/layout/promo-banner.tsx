"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Megaphone, X } from "lucide-react";
import { catalogService } from "@/services";
import { useAsync } from "@/hooks/use-async";

/**
 * Paid promotional placement shown across the top of the platform.
 * Rotates active campaigns and reports impressions / clicks.
 */
export function PromoBanner() {
  const { data: campaigns } = useAsync(() => catalogService.getActivePromotions(), []);
  const [i, setI] = useState(0);
  const [hidden, setHidden] = useState(false);
  const current = campaigns?.[i % (campaigns?.length || 1)];

  useEffect(() => {
    if (!campaigns || campaigns.length < 2) return;
    const t = setInterval(() => setI((x) => x + 1), 7000);
    return () => clearInterval(t);
  }, [campaigns]);

  useEffect(() => {
    if (current) catalogService.trackPromo(current.id, "impression").catch(() => undefined);
  }, [current]);

  if (hidden || !current) return <div className="h-0" />;

  return (
    <div className="relative z-[60] overflow-hidden bg-gradient-to-r from-coral-500 via-coral-400 to-violet-500 text-ink-950">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-3 px-10 text-xs md:text-sm">
        <span className="hidden items-center gap-1.5 rounded-full bg-ink-950/15 px-2 py-0.5 text-[10px] font-semibold tracking-widest uppercase sm:flex">
          <Megaphone className="size-3" /> Promoted
        </span>
        <p key={current.id} className="truncate font-medium">
          <span className="font-semibold">{current.title}</span>
          <span className="hidden opacity-80 md:inline">  {current.subtitle}</span>
        </p>
        <Link
          href={current.href}
          onClick={() => catalogService.trackPromo(current.id, "click")}
          className="shrink-0 rounded-full bg-ink-950 px-3 py-1 text-[11px] font-semibold text-cream transition hover:bg-ink-800"
        >
          {current.ctaLabel}
        </Link>
      </div>
      <button onClick={() => setHidden(true)} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 hover:bg-ink-950/10" aria-label="Dismiss promotion">
        <X className="size-4" />
      </button>
    </div>
  );
}
