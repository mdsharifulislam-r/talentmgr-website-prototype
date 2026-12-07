"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title?: React.ReactNode; children: React.ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button aria-label="Close" className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-ink-850 p-6 shadow-2xl", className)}>
        <div className="mb-4 flex items-start justify-between gap-4">
          {title ? <h3 className="font-display text-xl font-semibold">{title}</h3> : <span />}
          <button onClick={onClose} className="rounded-full p-1.5 text-mist hover:bg-white/5 hover:text-cream" aria-label="Close dialog">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
