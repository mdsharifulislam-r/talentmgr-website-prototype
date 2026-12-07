"use client";

import { Share2 } from "lucide-react";
import { useToast } from "@/contexts/toast-context";

export function ShareButton({ title }: { title: string }) {
  const toast = useToast();
  return (
    <button
      onClick={async () => {
        const url = window.location.href;
        if (navigator.share) await navigator.share({ title, url }).catch(() => undefined);
        else {
          await navigator.clipboard.writeText(url);
          toast("Link copied", "info");
        }
      }}
      className="grid size-10 place-items-center rounded-full border border-white/15 text-mist transition hover:border-white/30 hover:text-cream"
      aria-label="Share"
    >
      <Share2 className="size-4" />
    </button>
  );
}
