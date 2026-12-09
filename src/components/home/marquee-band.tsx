import { Sparkle } from "lucide-react";

const WORDS = ["Hip-Hop", "R&B", "Afrobeats", "Lo-fi", "Drill", "Neo-Soul", "Indie Pop", "Amapiano", "Alt Rock", "Jazz"];

/** Endless scrolling band of genres. Alternates solid and hollow type; pauses on hover. */
export function MarqueeBand() {
  // The list is rendered twice so the -50% translate loops seamlessly.
  const row = [...WORDS, ...WORDS];
  return (
    <div className="group relative -mx-4 mb-16 -rotate-1 overflow-hidden border-y border-white/8 bg-ink-850/60 py-5 backdrop-blur md:-mx-8" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-8 group-hover:[animation-play-state:paused]">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-8 font-display text-4xl whitespace-nowrap md:text-6xl">
            <span className={i % 2 ? "text-outline font-black italic" : "font-black"}>{w}</span>
            <Sparkle className="size-6 shrink-0 fill-coral-400 text-coral-400" />
          </span>
        ))}
      </div>
      {/* fade the edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r from-ink-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l from-ink-900 to-transparent" />
    </div>
  );
}
