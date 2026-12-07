"use client";

import { Heart } from "lucide-react";
import { useLibrary } from "@/contexts/library-context";
import { cn } from "@/lib/utils";

export function LikeButton({ trackId, className }: { trackId: string; className?: string }) {
  const lib = useLibrary();
  const liked = lib.isLiked(trackId);
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        lib.toggleLike(trackId);
      }}
      aria-pressed={liked}
      aria-label={liked ? "Remove from liked" : "Like"}
      className={cn("rounded-full p-1.5 transition hover:bg-white/5", liked ? "text-coral-400" : "text-mist hover:text-cream", className)}
    >
      <Heart className={cn("size-4", liked && "fill-current")} />
    </button>
  );
}
