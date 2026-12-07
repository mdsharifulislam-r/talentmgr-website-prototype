"use client";

import { useEffect, useState } from "react";
import { Search as SearchIcon, SearchX } from "lucide-react";
import { catalogService } from "@/services";
import { ArtistCard } from "@/components/music/artist-card";
import { ReleaseCard } from "@/components/music/release-card";
import { TrackList } from "@/components/music/track-list";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { Chips } from "@/components/ui/tabs";
import type { Artist, Release, Track } from "@/types";

type Results = { artists: Artist[]; releases: Release[]; tracks: Track[] };
const SUGGESTIONS = ["R&B", "Afrobeats", "Nova", "Velvet", "Drill", "Neo-Soul"];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  // Results are tagged with the query they answer; anything else is stale.
  const [found, setFound] = useState<{ q: string; data: Results } | null>(null);
  const term = q.trim();
  const results = term && found?.q === term ? found.data : null;
  const loading = !!term && found?.q !== term;

  // Debounced search
  useEffect(() => {
    if (!term) return;
    let active = true;
    const t = setTimeout(() => {
      catalogService.search(term).then((data) => active && setFound({ q: term, data }));
    }, 300);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [term]);

  const total = results ? results.artists.length + results.releases.length + results.tracks.length : 0;
  const show = (k: string) => filter === "All" || filter === k;

  return (
    <div className="pt-10">
      <h1 className="font-display text-5xl md:text-6xl">
        <span className="font-black">Search</span> <span className="font-extralight italic">everything</span>
      </h1>
      <div className="relative mt-8">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-6 size-5 -translate-y-1/2 text-mist" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Artists, mixtapes, tracks, genres…"
          className="h-16 w-full rounded-full border border-white/10 bg-ink-850 pr-6 pl-16 text-lg placeholder:text-mist/60 focus:border-coral-400/60"
          aria-label="Search"
        />
      </div>

      {!q && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-mist">
          Try:
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => setQ(s)} className="rounded-full border border-white/10 px-3 py-1 hover:border-coral-400 hover:text-cream">
              {s}
            </button>
          ))}
        </div>
      )}

      {q && (
        <div className="mt-6">
          <Chips options={["All", "Artists", "Releases", "Tracks"]} value={filter} onChange={setFilter} />
        </div>
      )}

      {loading && <CardGridSkeleton className="mt-10" />}

      {!loading && results && total === 0 && (
        <div className="mt-10">
          <EmptyState icon={SearchX} title={`No results for “${q}”`} description="Check the spelling or try a broader term." />
        </div>
      )}

      {!loading && results && total > 0 && (
        <div className="mt-10 space-y-16">
          {show("Artists") && results.artists.length > 0 && (
            <section>
              <SectionHeading bold="Artists" />
              <div className="grid grid-cols-3 gap-6 md:grid-cols-6">
                {results.artists.map((a) => <ArtistCard key={a.id} artist={a} />)}
              </div>
            </section>
          )}
          {show("Releases") && results.releases.length > 0 && (
            <section>
              <SectionHeading bold="Releases" />
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
                {results.releases.map((r) => <ReleaseCard key={r.id} release={r} />)}
              </div>
            </section>
          )}
          {show("Tracks") && results.tracks.length > 0 && (
            <section>
              <SectionHeading bold="Tracks" />
              <TrackList tracks={results.tracks} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
