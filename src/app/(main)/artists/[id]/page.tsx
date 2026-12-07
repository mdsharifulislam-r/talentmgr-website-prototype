import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, Crown, Globe, MapPin } from "lucide-react";
import { FollowButton } from "@/components/music/follow-button";
import { PlayButton } from "@/components/music/play-button";
import { TrackList } from "@/components/music/track-list";
import { ReleaseCard } from "@/components/music/release-card";
import { ReportButton } from "@/components/music/report-button";
import { ShareButton } from "@/components/music/share-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton, RowsSkeleton } from "@/components/ui/skeleton";
import { catalogService } from "@/services";
import { compact, formatDate } from "@/lib/utils";

async function Artist({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const artist = await catalogService.getArtist(id);
  if (!artist) notFound();

  const releases = await catalogService.getReleases({ artistId: id });
  const own = releases.filter((r) => r.section !== "collab");
  const collabs = releases.filter((r) => r.section === "collab");
  const trackIds = releases.flatMap((r) => r.trackIds);
  const tracks = (await catalogService.getTracks(trackIds)).sort((a, b) => b.plays - a.plays).slice(0, 6);

  return (
    <>
      <section className="relative mt-6 overflow-hidden rounded-[2.5rem]">
        <div className="relative h-64 md:h-80">
          <Image src={artist.cover} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />
        </div>
        <div className="relative -mt-24 flex flex-col gap-6 px-6 pb-2 md:flex-row md:items-end md:px-10">
          <div className="relative size-36 shrink-0 overflow-hidden rounded-full ring-4 ring-ink-900 md:size-44">
            <Image src={artist.avatar} alt={artist.name} fill sizes="176px" className="object-cover" />
          </div>
          <div className="flex-1">
            <p className="flex items-center gap-2 text-xs tracking-[0.25em] text-coral-300 uppercase">
              {artist.tier === "major" ? <Crown className="size-3.5 text-gold-400" /> : null}
              {artist.tier === "major" ? "Major artist" : "Emerging artist"}
            </p>
            <h1 className="mt-2 flex items-center gap-3 font-display text-5xl font-black md:text-6xl">
              {artist.name}
              {artist.verification === "verified" && <BadgeCheck className="size-8 text-violet-400" aria-label="Verified" />}
            </h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-mist">
              <span><span className="text-cream">{compact(artist.followers)}</span> followers</span>
              <span><span className="text-cream">{compact(artist.monthlyListeners)}</span> monthly listeners</span>
              <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {artist.location}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {tracks[0] && <PlayButton track={tracks[0]} queue={tracks} />}
            <FollowButton artistId={artist.id} />
            <ShareButton title={artist.name} />
            <ReportButton targetType="artist" targetId={artist.id} label={artist.name} />
          </div>
        </div>
      </section>

      <div className="mt-14 grid gap-12 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeading bold="Popular" light="tracks" />
          <TrackList tracks={tracks} />
        </section>
        <aside>
          <SectionHeading bold="About" />
          <div className="rounded-3xl border border-white/8 bg-ink-850/60 p-6">
            <p className="text-sm leading-relaxed text-cream/85">{artist.bio}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {artist.genres.map((g) => (
                <span key={g} className="rounded-full bg-white/5 px-3 py-1 text-xs text-mist">{g}</span>
              ))}
            </div>
            <div className="mt-5 space-y-1 border-t border-white/5 pt-4 text-xs text-mist">
              <p>{artist.handle}</p>
              <p className="flex items-center gap-1.5"><Globe className="size-3.5" /> On the platform since {formatDate(artist.joinedAt, { month: "long", year: "numeric" })}</p>
            </div>
          </div>
        </aside>
      </div>

      {own.length > 0 && (
        <section className="mt-20">
          <SectionHeading bold={artist.tier === "major" ? "Discography" : "Mixtapes"} />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {own.map((r) => (
              <ReleaseCard key={r.id} release={r} artistName={artist.name} />
            ))}
          </div>
        </section>
      )}

      {collabs.length > 0 && (
        <section className="mt-20">
          <SectionHeading bold="Special" light="collaborations" href="/collaborations" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {collabs.map((r) => (
              <ReleaseCard key={r.id} release={r} artistName="Collaboration" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ArtistPage({ params }: PageProps<"/artists/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mt-6 space-y-10">
          <Skeleton className="h-80 w-full rounded-[2.5rem]" />
          <RowsSkeleton rows={6} />
        </div>
      }
    >
      <Artist params={params} />
    </Suspense>
  );
}
