import Image from "next/image";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { compact } from "@/lib/utils";
import type { Artist } from "@/types";

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <Link data-reveal="zoom" href={`/artists/${artist.id}`} className="group block text-center">
      <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full ring-1 ring-white/10 transition duration-500 group-hover:ring-4 group-hover:ring-coral-400/50 group-hover:ring-offset-4 group-hover:ring-offset-ink-900">
        <Image src={artist.avatar} alt={artist.name} fill sizes="(min-width:1024px) 14vw, 40vw" className="object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 truncate font-display text-base font-semibold">
        {artist.name}
        {artist.verification === "verified" && <BadgeCheck className="size-4 shrink-0 text-violet-400" />}
      </p>
      <p className="text-xs text-mist">{compact(artist.followers)} followers</p>
    </Link>
  );
}
