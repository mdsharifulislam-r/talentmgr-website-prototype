import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarClock, Disc3, Upload } from "lucide-react";
import { SectionHero } from "@/components/music/section-hero";
import { FilterBar } from "@/components/music/filter-bar";
import { SectionHeading } from "@/components/ui/section-heading";
import { ReleaseCard } from "@/components/music/release-card";
import { ArtistCard } from "@/components/music/artist-card";
import { TrackList } from "@/components/music/track-list";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { CardGridSkeleton, RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { catalogService } from "@/services";
import { IMG } from "@/lib/images";

export const metadata: Metadata = { title: "Emerging Artists" };

const GENRES = ["R&B", "Hip-Hop", "Afrobeats", "Trap", "Neo-Soul", "Alt R&B", "Indie Pop", "Drill", "Soul", "Alternative"];

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const genre = typeof sp.genre === "string" ? sp.genre : undefined;
  const sort = sp.sort === "popular" ? "popular" : "new";
  const q = typeof sp.q === "string" ? sp.q : undefined;

  const [releases, artists, tracks] = await Promise.all([
    catalogService.getReleases({ section: "emerging", genre, sort, q }),
    catalogService.getArtists({ tier: "emerging" }),
    catalogService.getTopTracks("emerging", 8),
  ]);
  const shownArtists = genre ? artists.filter((a) => a.genres.includes(genre)) : artists;
  const name = (id: string) => artists.find((a) => a.id === id)?.name;

  return (
    <>
      <div className="mt-10">
        <FilterBar basePath="/emerging" genres={GENRES} active={genre} sort={sort} q={q} />
      </div>

      <section className="mt-10">
        <SectionHeading bold="Mixtapes" light={genre ? `in ${genre}` : "for you"} />
        {releases.length ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {releases.map((r) => (
              <ReleaseCard key={r.id} release={r} artistName={name(r.artistId)} />
            ))}
          </div>
        ) : (
          <EmptyState icon={Disc3} title="No mixtapes match" description="Try another genre or clear your search." action={<ButtonLink href="/emerging" variant="outline" size="sm">Clear filters</ButtonLink>} />
        )}
      </section>

      <section className="mt-20 grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SectionHeading bold="Emerging" light="chart" />
          <TrackList tracks={tracks} />
        </div>
        <div className="lg:col-span-2">
          <SectionHeading bold="Artists" light="to watch" />
          <div className="grid grid-cols-3 gap-5">
            {shownArtists.slice(0, 9).map((a) => (
              <ArtistCard key={a.id} artist={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function EmergingPage({ searchParams }: PageProps<"/emerging">) {
  return (
    <>
      <SectionHero
        eyebrow="01 · Discovery"
        bold="Emerging"
        light="Artists"
        image={IMG.mic}
        description="Independent artists, uploaded and approved for discovery. No major-label noise  just new voices, one mixtape every two weeks."
      >
        <ButtonLink href="/studio/upload">
          <Upload className="size-4" /> Upload your mixtape
        </ButtonLink>
        <span className="flex items-center gap-2 text-xs text-mist">
          <CalendarClock className="size-4 text-coral-300" /> Bi-weekly release policy keeps the feed fresh
        </span>
      </SectionHero>

      <Suspense
        fallback={
          <div className="mt-10 space-y-10">
            <Skeleton className="h-10 w-full" />
            <CardGridSkeleton count={5} />
            <RowsSkeleton />
          </div>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}
