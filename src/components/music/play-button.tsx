"use client";

import { useState } from "react";
import { Loader2, Lock, Pause, Play } from "lucide-react";
import { usePlayer } from "@/contexts/player-context";
import { catalogService } from "@/services";
import { cn } from "@/lib/utils";
import type { Release, Track } from "@/types";

const sizes = { sm: "size-9", md: "size-12", lg: "size-14" };
const icon = { sm: "size-4", md: "size-5", lg: "size-6" };

/** Plays a single track, or a whole release (lazy-loads its tracks). */
export function PlayButton({ track, queue, release, size = "md", className }: { track?: Track; queue?: Track[]; release?: Release; size?: keyof typeof sizes; className?: string }) {
  const player = usePlayer();
  const [loading, setLoading] = useState(false);

  const isActive = track
    ? player.current?.id === track.id
    : !!release && player.current?.releaseId === release.id;
  const playing = isActive && player.isPlaying;
  const locked = track ? !player.canPlay(track) : release ? release.section !== "emerging" && !player.canPlay({ section: release.section } as Track) : false;

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isActive) return player.toggle();
    if (track) return player.play(track, queue);
    if (release) {
      setLoading(true);
      try {
        const tracks = await catalogService.getTracks(release.trackIds);
        if (tracks[0]) player.play(tracks[0], tracks);
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <button
      onClick={onClick}
      aria-label={playing ? "Pause" : locked ? "Premium  unlock to play" : "Play"}
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-cream text-ink-950 shadow-xl transition hover:scale-105 active:scale-95",
        locked && "bg-gradient-to-br from-violet-400 to-coral-400",
        sizes[size],
        className,
      )}
    >
      {loading ? (
        <Loader2 className={cn(icon[size], "animate-spin")} />
      ) : playing ? (
        <Pause className={cn(icon[size], "fill-current")} />
      ) : locked ? (
        <Lock className={icon[size]} />
      ) : (
        <Play className={cn(icon[size], "ml-0.5 fill-current")} />
      )}
    </button>
  );
}
