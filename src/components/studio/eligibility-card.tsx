"use client";

import { useState } from "react";
import { CalendarClock, Upload } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

/** Circular countdown for the bi-weekly upload policy. */
export function EligibilityCard({ canUpload, next, last, windowDays }: { canUpload: boolean; next?: string; last?: string; windowDays: number }) {
  const [now] = useState(() => Date.now());
  const nextMs = next ? new Date(next).getTime() : now;
  const lastMs = last ? new Date(last).getTime() : now - windowDays * 86400000;
  const total = Math.max(1, nextMs - lastMs);
  const pct = canUpload ? 100 : Math.min(100, Math.max(0, ((now - lastMs) / total) * 100));
  const daysLeft = Math.max(0, Math.ceil((nextMs - now) / 86400000));

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="relative grid size-24 shrink-0 place-items-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-coral-400)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${pct * 0.974} 100`} />
          </svg>
          <div className="text-center">
            {canUpload ? <Upload className="mx-auto size-6 text-coral-300" /> : <p className="font-display text-2xl font-bold">{daysLeft}d</p>}
          </div>
        </div>
        <div>
          <p className="font-display text-lg font-semibold">{canUpload ? "You can upload now" : "Next slot opens soon"}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-mist">
            <CalendarClock className="size-3.5" />
            {canUpload ? `Last upload ${last ? formatDate(last) : ""}` : `Eligible ${next ? formatDate(next) : "soon"}`}
          </p>
        </div>
      </div>
      {canUpload && (
        <ButtonLink href="/studio/upload" variant="outline" size="sm" className="mt-5 w-full">
          Start an upload
        </ButtonLink>
      )}
    </div>
  );
}
