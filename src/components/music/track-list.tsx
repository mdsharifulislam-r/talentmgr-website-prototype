"use client";

import Image from "next/image";
import Link from "next/link";
import { Lock, Pause, Play } from "lucide-react";
import { usePlayer } from "@/contexts/player-context";
import { LikeButton } from "./like-button";
import { Equalizer } from "./equalizer";
import { cn, compact, formatDuration } from "@/lib/utils";
import type { Track } from "@/types";

export function TrackList({ tracks, showArtwork = true, showPlays = true, numbered = true }: { tracks: Track[]; showArtwork?: boolean; showPlays?: boolean; numbered?: boolean }) {
  const player = usePlayer();

  return (
    <div className="divide-y divide-white/5">
      {tracks.map((t, i) => {
        const active = player.current?.id === t.id;
        const locked = !player.canPlay(t);
        return (
          <div
            key={t.id}
            onDoubleClick={() => player.play(t, tracks)}
            className={cn("group grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-white/[0.04] md:grid-cols-[2rem_1fr_8rem_4rem_2.5rem]", active && "bg-white/[0.05]")}
          >
            <button onClick={() => (active ? player.toggle() : player.play(t, tracks))} className="grid size-8 place-items-center text-sm text-mist" aria-label={`Play ${t.title}`}>
              {active && player.isPlaying ? (
                <>
                  <Equalizer className="group-hover:hidden" />
                  <Pause className="hidden size-4 fill-cream text-cream group-hover:block" />
                </>
              ) : (
                <>
                  <span className={cn("group-hover:hidden", active && "text-coral-400")}>{numbered ? i + 1 : "•"}</span>
                  {locked ? <Lock className="hidden size-4 text-violet-300 group-hover:block" /> : <Play className="hidden size-4 fill-cream text-cream group-hover:block" />}
                </>
              )}
            </button>
            <div className="flex min-w-0 items-center gap-3">
              {showArtwork && (
                <div className="relative size-11 shrink-0 overflow-hidden rounded-xl">
                  <Image src={t.artwork} alt="" fill sizes="44px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <p className={cn("flex items-center gap-2 truncate text-sm font-medium", active && "text-coral-300")}>
                  <span className="truncate">{t.title}</span>
                  {t.explicit && <span className="rounded bg-white/15 px-1 text-[9px] text-mist">E</span>}
                  {locked && <Lock className="size-3 shrink-0 text-violet-300" />}
                </p>
                <Link href={`/artists/${t.artistIds[0]}`} className="truncate text-xs text-mist hover:text-cream hover:underline">
                  {t.artistLine}
                </Link>
              </div>
            </div>
            {showPlays && <span className="hidden text-right text-xs text-mist md:block">{compact(t.plays)}</span>}
            <span className="hidden text-right text-xs text-mist tabular-nums md:block">{formatDuration(t.duration)}</span>
            <LikeButton trackId={t.id} className="justify-self-end" />
          </div>
        );
      })}
    </div>
  );
}
