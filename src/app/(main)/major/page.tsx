import type { Metadata } from "next";
import { Suspense } from "react";
import { Crown } from "lucide-react";
import { SectionHero } from "@/components/music/section-hero";
import { PremiumNotice } from "@/components/music/premium-notice";
import { SectionHeading } from "@/components/ui/section-heading";
import { ReleaseCard } from "@/components/music/release-card";
import { ArtistCard } from "@/components/music/artist-card";
import { TrackList } from "@/components/music/track-list";
import { ButtonLink } from "@/components/ui/button";
import { CardGridSkeleton, RowsSkeleton } from "@/components/ui/skeleton";
import { catalogService } from "@/services";
import { IMG } from "@/lib/images";

export const metadata: Metadata = { title: "Major Artists" };

async function Content() {
  const [artists, releases, tracks] = await Promise.all([
    catalogService.getArtists({ tier: "major" }),
    catalogService.getReleases({ section: "major" }),
    catalogService.getTopTracks("major", 8),
  ]);
  const name = (id: string) => artists.find((a) => a.id === id)?.name;
  return (
    <>
      <section className="mt-16">
        <SectionHeading bold="Major" light="Artists" />
        <div className="grid grid-cols-3 gap-6 md:grid-cols-6">
          {artists.map((a) => (
            <ArtistCard key={a.id} artist={a} />
          ))}
        </div>
      </section>
      <section className="mt-20">
        <SectionHeading bold="Latest" light="releases" />
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {releases.map((r) => (
            <ReleaseCard key={r.id} release={r} artistName={name(r.artistId)} />
          ))}
        </div>
      </section>
      <section className="mt-20">
        <SectionHeading bold="Premium" light="chart" />
        <TrackList tracks={tracks} />
      </section>
    </>
  );
}

export default function MajorPage() {
  return (
    <>
      <SectionHero eyebrow="02 · Premium" bold="Major" light="Artists" image={IMG.lights} description="The established names, the biggest records. The full major-artist catalog streams for Premium subscribers.">
        <ButtonLink href="/premium">
          <Crown className="size-4" /> Get Premium
        </ButtonLink>
      </SectionHero>
      <PremiumNotice what="major-artist releases" />
      <Suspense
        fallback={
          <div className="mt-16 space-y-12">
            <CardGridSkeleton />
            <RowsSkeleton />
          </div>
        }
      >
        <Content />
      </Suspense>
    </>
  );
}
