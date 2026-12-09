import Image from "next/image";
import Link from "next/link";
import { Crown, Handshake } from "lucide-react";
import { PlayButton } from "./play-button";
import { compact } from "@/lib/utils";
import type { Release } from "@/types";

export function ReleaseCard({ release, artistName }: { release: Release; artistName?: string }) {
  return (
    <Link data-reveal href={`/releases/${release.id}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-ink-800 shadow-black/40 transition duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-2xl">
        <Image src={release.artwork} alt={release.title} fill sizes="(min-width:1280px) 16vw, (min-width:640px) 30vw, 45vw" className="object-cover transition duration-700 ease-out group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-70" />
        {release.section !== "emerging" && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-ink-950/60 px-2.5 py-1 text-[10px] font-medium tracking-wider text-gold-400 uppercase backdrop-blur">
            {release.section === "collab" ? <Handshake className="size-3" /> : <Crown className="size-3" />}
            {release.section === "collab" ? "Collab" : "Premium"}
          </span>
        )}
        <div className="absolute right-3 bottom-3 translate-y-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 focus-within:opacity-100">
          <PlayButton release={release} size="sm" />
        </div>
      </div>
      <div className="mt-3 px-1">
        <p className="truncate font-display text-base font-semibold">{release.title}</p>
        <p className="mt-0.5 truncate text-xs text-mist">
          {artistName ?? release.genre} · {compact(release.plays)} plays
        </p>
      </div>
    </Link>
  );
}

/** Tall poster-style card used on the home hero rail (mirrors the reference). */
export function PosterCard({ release, artistName }: { release: Release; artistName: string }) {
  return (
    <Link data-reveal="zoom" href={`/releases/${release.id}`} className="group relative block aspect-[3/4] w-44 shrink-0 overflow-hidden rounded-3xl bg-ink-800 md:w-52">
      <Image src={release.artwork} alt={release.title} fill sizes="220px" className="object-cover transition duration-700 ease-out group-hover:scale-110 group-hover:rotate-1" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
      <div className="absolute top-3 right-3">
        <PlayButton release={release} size="sm" className="bg-white/20 text-cream backdrop-blur hover:bg-white/30" />
      </div>
      <div className="absolute inset-x-4 bottom-4">
        <p className="font-display text-lg leading-tight font-bold">{release.title}</p>
        <p className="mt-1 text-xs text-mist">{artistName}</p>
      </div>
    </Link>
  );
}
