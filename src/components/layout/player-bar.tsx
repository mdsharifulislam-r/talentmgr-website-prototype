"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ChevronUp, ListMusic, Maximize2, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { usePlayer } from "@/contexts/player-context";
import { LikeButton } from "@/components/music/like-button";
import { Equalizer } from "@/components/music/equalizer";
import { NowPlaying } from "@/components/player/now-playing";
import { cn, formatDuration } from "@/lib/utils";

export function PlayerBar() {
  const p = usePlayer();
  const [expanded, setExpanded] = useState(false);
  const close = useCallback(() => setExpanded(false), []);
  if (!p.current) return null;
  const t = p.current;
  const pct = p.duration ? (p.progress / p.duration) * 100 : 0;
  const VolumeIcon = p.muted || p.volume === 0 ? VolumeX : p.volume < 0.5 ? Volume1 : Volume2;

  return (
    <>
    <NowPlaying open={expanded} onClose={close} />
    <div className="fixed inset-x-0 bottom-0 z-[70] p-2 md:p-3">
      <div className="glass mx-auto flex max-w-7xl items-center gap-4 rounded-3xl bg-ink-850/85 px-3 py-2.5 shadow-2xl shadow-black/40 md:px-5">
        {/* now playing */}
        <div className="flex min-w-0 flex-1 items-center gap-3 md:w-72 md:flex-none">
          <button onClick={() => setExpanded(true)} aria-label="Open full player" className="group relative size-12 shrink-0">
            <span className={cn("absolute inset-0 overflow-hidden rounded-full ring-2 ring-white/10 transition group-hover:ring-coral-400/60", p.isPlaying && "animate-spin-slow")}>
              <Image src={t.artwork} alt="" fill sizes="48px" className="object-cover" />
              <span className="absolute inset-[38%] rounded-full bg-ink-850" />
            </span>
            <span className="absolute inset-0 grid place-items-center rounded-full bg-ink-950/60 opacity-0 transition group-hover:opacity-100">
              <ChevronUp className="size-5" />
            </span>
          </button>
          <div className="min-w-0">
            <button onClick={() => setExpanded(true)} className="flex max-w-full items-center gap-2 truncate text-left text-sm font-medium hover:text-coral-300">
              <span className="truncate">{t.title}</span>
              {p.isPlaying && <Equalizer className="hidden sm:flex" />}
            </button>
            <Link href={`/artists/${t.artistIds[0]}`} className="block truncate text-xs text-mist hover:underline">
              {t.artistLine}
            </Link>
          </div>
          <LikeButton trackId={t.id} className="hidden sm:block" />
        </div>

        {/* controls */}
        <div className="flex flex-col items-center gap-1 md:flex-1">
          <div className="flex items-center gap-1 md:gap-3">
            <IconBtn onClick={p.toggleShuffle} active={p.shuffle} label="Shuffle" className="hidden md:grid"><Shuffle className="size-4" /></IconBtn>
            <IconBtn onClick={p.prev} label="Previous" className="hidden sm:grid"><SkipBack className="size-4 fill-current" /></IconBtn>
            <button onClick={p.toggle} aria-label={p.isPlaying ? "Pause" : "Play"} className="grid size-10 place-items-center rounded-full bg-cream text-ink-950 transition hover:scale-105">
              {p.isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
            </button>
            <IconBtn onClick={p.next} label="Next"><SkipForward className="size-4 fill-current" /></IconBtn>
            <IconBtn onClick={p.cycleRepeat} active={p.repeat !== "off"} label={`Repeat ${p.repeat}`} className="hidden md:grid">
              {p.repeat === "one" ? <Repeat1 className="size-4" /> : <Repeat className="size-4" />}
            </IconBtn>
          </div>
          <div className="hidden w-full max-w-xl items-center gap-3 text-[11px] text-mist tabular-nums md:flex">
            <span className="w-9 text-right">{formatDuration(p.progress)}</span>
            <input
              type="range"
              className="range"
              min={0}
              max={p.duration || 0}
              step={0.5}
              value={p.progress}
              onChange={(e) => p.seek(Number(e.target.value))}
              aria-label="Seek"
              style={{ background: `linear-gradient(to right, var(--color-coral-400) ${pct}%, rgb(255 255 255 / 0.15) ${pct}%)` }}
            />
            <span className="w-9">{formatDuration(p.duration)}</span>
          </div>
        </div>

        {/* volume */}
        <div className="hidden w-56 items-center justify-end gap-2 lg:flex">
          <IconBtn onClick={() => setExpanded(true)} label="Queue"><ListMusic className="size-4" /></IconBtn>
          <IconBtn onClick={p.toggleMute} label="Mute"><VolumeIcon className="size-4" /></IconBtn>
          <input
            type="range"
            className="range w-24"
            min={0}
            max={1}
            step={0.01}
            value={p.muted ? 0 : p.volume}
            onChange={(e) => p.setVolume(Number(e.target.value))}
            aria-label="Volume"
            style={{ background: `linear-gradient(to right, var(--color-cream) ${(p.muted ? 0 : p.volume) * 100}%, rgb(255 255 255 / 0.15) 0)` }}
          />
          <IconBtn onClick={() => setExpanded(true)} label="Expand player"><Maximize2 className="size-4" /></IconBtn>
        </div>
        <IconBtn onClick={() => setExpanded(true)} label="Expand player" className="lg:hidden"><ChevronUp className="size-5" /></IconBtn>
      </div>
      {/* mobile progress line */}
      <div className="mx-auto -mt-1 h-0.5 max-w-7xl overflow-hidden rounded-full px-6 md:hidden">
        <div className="h-full bg-coral-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
    </>
  );
}

function IconBtn({ children, onClick, active, label, className }: { children: React.ReactNode; onClick?: () => void; active?: boolean; label: string; className?: string }) {
  return (
    <button onClick={onClick} aria-label={label} className={cn("grid size-8 place-items-center rounded-full transition hover:bg-white/5", active ? "text-coral-400" : "text-mist hover:text-cream", className)}>
      {children}
    </button>
  );
}
