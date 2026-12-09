"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { ChevronDown, Disc3, ListMusic, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { usePlayer } from "@/contexts/player-context";
import { LikeButton } from "@/components/music/like-button";
import { Equalizer } from "@/components/music/equalizer";
import { Visualizer } from "./visualizer";
import { cn, formatDuration } from "@/lib/utils";
import type { Track } from "@/types";

/** Full-screen "now playing" view that slides up over the site. */
export function NowPlaying({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = usePlayer();
  const t = p.current;
  // Latest toggle for the key handler, without re-binding it on every progress tick.
  const toggleRef = useRef(p.toggle);
  useEffect(() => {
    toggleRef.current = p.toggle;
  }, [p.toggle]);

  // Esc closes, Space plays/pauses; page behind doesn't scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const tag = (e.target as HTMLElement).tagName;
      if (e.code === "Space" && tag !== "INPUT" && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        toggleRef.current();
      }
    };
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!t) return null;
  const VolumeIcon = p.muted || p.volume === 0 ? VolumeX : p.volume < 0.5 ? Volume1 : Volume2;
  const upNext = p.queue;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
      inert={!open}
      data-lenis-prevent
      className={cn(
        "fixed inset-0 z-[75] overflow-hidden bg-ink-950 transition-[translate,opacity,visibility] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        open ? "visible translate-y-0 opacity-100" : "invisible translate-y-full opacity-0",
      )}
    >
      {/* ambient backdrop from the artwork; re-keyed so it crossfades per track */}
      <div key={t.id} className="page-in absolute inset-0">
        <Image src={t.artwork} alt="" fill sizes="100vw" className="scale-150 object-cover opacity-45 blur-[90px] saturate-150" />
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-ink-950/30 via-ink-950/60 to-ink-950" />
      <div className="aurora absolute -top-40 -left-40 size-[36rem] rounded-full bg-coral-500/15 blur-[120px]" />
      <div className="aurora absolute -right-40 -bottom-40 size-[36rem] rounded-full bg-violet-500/20 blur-[120px] [animation-delay:-9s]" />
      <Visualizer variant="waves" bars={48} className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-70" />

      <div className="no-scrollbar relative flex h-full flex-col overflow-y-auto">
        {/* top bar */}
        <header className="flex items-center justify-between px-5 py-4 md:px-10">
          <button onClick={onClose} aria-label="Close player" className="grid size-11 place-items-center rounded-full bg-white/8 backdrop-blur transition hover:bg-white/15">
            <ChevronDown className="size-5" />
          </button>
          <div className="text-center">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-mist uppercase">Now playing</p>
            <Link href={`/releases/${t.releaseId}`} onClick={onClose} className="text-sm font-medium hover:underline">
              View release
            </Link>
          </div>
          <LikeButton trackId={t.id} className="grid size-11 place-items-center rounded-full bg-white/8 backdrop-blur hover:bg-white/15" />
        </header>

        <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 pb-16 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* record + sleeve */}
          <div className={cn("flex justify-center transition-all delay-150 duration-1000", open ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0")}>
            <Turntable track={t} playing={p.isPlaying} />
          </div>

          {/* info + controls */}
          <div className={cn("min-w-0 transition-all delay-300 duration-1000", open ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0")}>
            <div key={t.id} className="enter">
              <h2 className="font-display text-4xl leading-[1.05] font-black md:text-6xl">{t.title}</h2>
              <Link href={`/artists/${t.artistIds[0]}`} onClick={onClose} className="mt-3 inline-block text-lg text-mist transition hover:text-cream">
                {t.artistLine}
              </Link>
            </div>

            <Visualizer bars={56} className="mt-8 h-16 w-full" />

            <WaveformSeek track={t} progress={p.progress} duration={p.duration} onSeek={p.seek} />

            {/* transport */}
            <div className="mt-8 flex items-center justify-between gap-2 sm:justify-start sm:gap-6">
              <Ctl onClick={p.toggleShuffle} active={p.shuffle} label="Shuffle"><Shuffle className="size-5" /></Ctl>
              <Ctl onClick={p.prev} label="Previous"><SkipBack className="size-6 fill-current" /></Ctl>
              <button
                onClick={p.toggle}
                aria-label={p.isPlaying ? "Pause" : "Play"}
                className="relative grid size-20 place-items-center rounded-full bg-linear-135 from-coral-400 to-coral-500 text-ink-950 shadow-2xl shadow-coral-500/40 transition hover:scale-105 active:scale-95"
              >
                {p.isPlaying && <span className="absolute inset-0 animate-ping rounded-full bg-coral-400/30 [animation-duration:2.4s]" />}
                {p.isPlaying ? <Pause className="size-7 fill-current" /> : <Play className="ml-1 size-7 fill-current" />}
              </button>
              <Ctl onClick={p.next} label="Next"><SkipForward className="size-6 fill-current" /></Ctl>
              <Ctl onClick={p.cycleRepeat} active={p.repeat !== "off"} label={`Repeat ${p.repeat}`}>
                {p.repeat === "one" ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}
              </Ctl>
            </div>

            {/* volume */}
            <div className="mt-6 flex max-w-xs items-center gap-3">
              <Ctl onClick={p.toggleMute} label="Mute"><VolumeIcon className="size-5" /></Ctl>
              <input
                type="range"
                className="range"
                min={0}
                max={1}
                step={0.01}
                value={p.muted ? 0 : p.volume}
                onChange={(e) => p.setVolume(Number(e.target.value))}
                aria-label="Volume"
                style={{ background: `linear-gradient(to right, var(--color-cream) ${(p.muted ? 0 : p.volume) * 100}%, rgb(255 255 255 / 0.15) 0)` }}
              />
            </div>

            {/* queue */}
            {upNext.length > 1 && (
              <div className="mt-10">
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-mist uppercase">
                  <ListMusic className="size-4" /> Queue
                </p>
                <ul className="no-scrollbar max-h-64 space-y-1 overflow-y-auto rounded-2xl border border-white/8 bg-white/[0.03] p-2 backdrop-blur">
                  {upNext.map((q, i) => {
                    const active = q.id === t.id;
                    return (
                      <li key={q.id}>
                        <button
                          onClick={() => p.play(q, upNext)}
                          className={cn("flex w-full items-center gap-3 rounded-xl p-2 text-left transition", active ? "bg-white/10" : "hover:bg-white/5")}
                        >
                          <span className="w-5 text-center text-xs text-mist tabular-nums">{active && p.isPlaying ? <Equalizer /> : i + 1}</span>
                          <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
                            <Image src={q.artwork} alt="" fill sizes="40px" className="object-cover" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={cn("block truncate text-sm", active && "text-coral-300")}>{q.title}</span>
                            <span className="block truncate text-xs text-mist">{q.artistLine}</span>
                          </span>
                          <span className="text-xs text-mist tabular-nums">{formatDuration(q.duration)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Album sleeve with a vinyl record that slides out and spins while playing. */
function Turntable({ track, playing }: { track: Track; playing: boolean }) {
  return (
    <div className="relative" style={{ "--s": "min(58vw, 24rem)", width: "calc(var(--s) * 1.42)", height: "var(--s)" } as React.CSSProperties}>
      {/* vinyl */}
      <div
        className="absolute top-[3%] transition-[left] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ width: "calc(var(--s) * 0.94)", height: "calc(var(--s) * 0.94)", left: playing ? "calc(var(--s) * 0.45)" : "calc(var(--s) * 0.04)" }}
      >
        <div
          className="size-full animate-[spin_3.2s_linear_infinite] rounded-full shadow-2xl shadow-black/60"
          style={{
            animationPlayState: playing ? "running" : "paused",
            background: "repeating-radial-gradient(circle at center, #121222 0 1.5px, #1c1c30 1.5px 3px)",
          }}
        >
          <div className="absolute inset-[31%] overflow-hidden rounded-full ring-4 ring-black/40">
            <Image src={track.artwork} alt="" fill sizes="160px" className="object-cover" />
          </div>
          <span className="absolute inset-[48.5%] rounded-full bg-ink-950" />
        </div>
        {/* static light sheen (doesn't spin, so the record reads as glossy) */}
        <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgb(255_255_255/0.09)_25deg,transparent_60deg,transparent_180deg,rgb(255_255_255/0.07)_205deg,transparent_240deg)]" />
      </div>

      {/* sleeve */}
      <div className="absolute top-0 left-0 z-10" style={{ width: "var(--s)", height: "var(--s)" }}>
        <div key={track.id} className="enter-zoom relative size-full overflow-hidden rounded-3xl shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/10">
          <Image src={track.artwork} alt={track.title} fill sizes="400px" priority className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-tr from-black/20 via-transparent to-white/10" />
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-ink-950/60 px-2.5 py-1 text-[10px] font-medium tracking-widest uppercase backdrop-blur">
            <Disc3 className={cn("size-3", playing && "animate-spin")} /> {playing ? "Spinning" : "Paused"}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Stable pseudo-random bar heights (0.25–1) for a track, so its waveform never changes. */
function waveformFor(id: string, count = 72): number[] {
  let seed = [...id].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    out.push(0.25 + 0.75 * Math.abs(Math.sin(i * 0.35)) * (0.5 + (seed / 2 ** 32) * 0.5));
  }
  return out;
}

/** SoundCloud-style seek bar: bars generated from the track id, click or drag to seek. */
function WaveformSeek({ track, progress, duration, onSeek }: { track: Track; progress: number; duration: number; onSeek: (s: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const heights = useMemo(() => waveformFor(track.id), [track.id]);
  const ratio = duration ? progress / duration : 0;

  const seekAt = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !duration) return;
    onSeek(Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * duration);
  };

  return (
    <div className="mt-6">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(progress)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          seekAt(e.clientX);
        }}
        onPointerMove={(e) => e.buttons === 1 && seekAt(e.clientX)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") onSeek(Math.min(duration, progress + 5));
          if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 5));
        }}
        className="group flex h-14 cursor-pointer touch-none items-center gap-[3px] outline-none"
      >
        {heights.map((h, i) => {
          const played = i / heights.length < ratio;
          return (
            <span
              key={i}
              className={cn("flex-1 rounded-full transition-colors duration-300", played ? "bg-linear-to-t from-coral-500 to-coral-300" : "bg-white/15 group-hover:bg-white/25")}
              style={{ height: `${h * 100}%` }}
            />
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-mist tabular-nums">
        <span>{formatDuration(progress)}</span>
        <span>{formatDuration(duration)}</span>
      </div>
    </div>
  );
}

function Ctl({ children, onClick, active, label }: { children: React.ReactNode; onClick?: () => void; active?: boolean; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn("grid size-12 place-items-center rounded-full transition hover:scale-110 hover:bg-white/8", active ? "text-coral-400" : "text-cream/80 hover:text-cream")}
    >
      {children}
    </button>
  );
}
