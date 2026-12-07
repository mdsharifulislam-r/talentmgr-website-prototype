import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, Calendar, Clock3, Crown, Disc3, Handshake, Heart } from "lucide-react";
import { PlayButton } from "@/components/music/play-button";
import { TrackList } from "@/components/music/track-list";
import { ReleaseCard } from "@/components/music/release-card";
import { ReportButton } from "@/components/music/report-button";
import { ShareButton } from "@/components/music/share-button";
import { FollowButton } from "@/components/music/follow-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton, RowsSkeleton } from "@/components/ui/skeleton";
import { catalogService } from "@/services";
import { compact, formatDate, formatDuration } from "@/lib/utils";

async function ReleaseView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const release = await catalogService.getRelease(id);
  if (!release) notFound();

  const [tracks, artist, more] = await Promise.all([
    catalogService.getTracks(release.trackIds),
    catalogService.getArtist(release.artistId),
    catalogService.getReleases({ artistId: release.artistId, limit: 6 }),
  ]);
  const featured = await Promise.all((release.featuredArtistIds ?? []).map((fid) => catalogService.getArtist(fid)));
  const total = tracks.reduce((s, t) => s + t.duration, 0);
  const typeLabel = { mixtape: "Mixtape", single: "Single", album: "Album", collab: "Special collaboration" }[release.type];

  return (
    <>
      <section className="relative isolate mt-6 overflow-hidden rounded-[2.5rem] border border-white/8 p-6 md:p-10">
        <Image src={release.artwork} alt="" fill sizes="100vw" className="-z-10 scale-125 object-cover opacity-40 blur-3xl" />
        <div className="absolute inset-0 -z-10 bg-ink-900/60" />
        <div className="flex flex-col gap-8 md:flex-row md:items-end">
          <div className="relative aspect-square w-full max-w-64 shrink-0 overflow-hidden rounded-3xl shadow-2xl shadow-black/50">
            <Image src={release.artwork} alt={release.title} fill priority sizes="256px" className="object-cover" />
          </div>
          <div className="flex-1">
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.25em] text-coral-300 uppercase">
              {release.section === "collab" ? <Handshake className="size-3.5" /> : release.section === "major" ? <Crown className="size-3.5 text-gold-400" /> : <Disc3 className="size-3.5" />}
              {typeLabel}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-none font-black md:text-6xl">{release.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              {artist && (
                <Link href={`/artists/${artist.id}`} className="flex items-center gap-2 font-medium hover:underline">
                  <span className="relative size-6 overflow-hidden rounded-full">
                    <Image src={artist.avatar} alt="" fill sizes="24px" className="object-cover" />
                  </span>
                  {artist.name}
                </Link>
              )}
              {featured.filter(Boolean).map((f) => (
                <Link key={f!.id} href={`/artists/${f!.id}`} className="text-mist hover:text-cream hover:underline">× {f!.name}</Link>
              ))}
              <span className="text-mist">· {release.genre}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-mist">
              <span className="flex items-center gap-1"><Calendar className="size-3.5" /> {formatDate(release.releasedAt)}</span>
              <span className="flex items-center gap-1"><Clock3 className="size-3.5" /> {tracks.length} tracks, {formatDuration(total)}</span>
              <span className="flex items-center gap-1"><Heart className="size-3.5" /> {compact(release.likes)}</span>
              <span>{compact(release.plays)} plays</span>
            </div>
          </div>
        </div>
        <div className="mt-8 flex items-center gap-3">
          <PlayButton release={release} size="lg" />
          {artist && <FollowButton artistId={artist.id} />}
          <ShareButton title={release.title} />
          <ReportButton targetType="release" targetId={release.id} label={release.title} />
        </div>
      </section>

      <div className="mt-12 grid gap-12 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeading bold="Tracklist" />
          <TrackList tracks={tracks} showArtwork={false} />
        </section>
        <aside className="space-y-5">
          <div className="rounded-3xl border border-white/8 bg-ink-850/60 p-6">
            <p className="label">About this release</p>
            <p className="text-sm leading-relaxed text-cream/85">{release.description}</p>
          </div>
          {release.section === "collab" && (
            <div className="rounded-3xl border border-mint-400/20 bg-mint-400/[0.04] p-6">
              <p className="flex items-center gap-2 font-semibold text-mint-400">
                <BadgeCheck className="size-5" /> Split sheet approved
              </p>
              <p className="mt-2 text-sm text-mist">
                All contributors approved their roles and revenue shares (totaling 100%) before release. Contributors can view percentages and earnings in their Artist Studio.
              </p>
            </div>
          )}
          {release.section === "emerging" && (
            <div className="rounded-3xl border border-white/8 p-6 text-xs text-mist">
              Mixtapes are released for discovery and promotion. The uploading artist has confirmed they hold the rights or permissions for all beats, samples and compositions used.
            </div>
          )}
        </aside>
      </div>

      {more.filter((r) => r.id !== release.id).length > 0 && (
        <section className="mt-20">
          <SectionHeading bold="More from" light={artist?.name} href={artist ? `/artists/${artist.id}` : undefined} />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {more
              .filter((r) => r.id !== release.id)
              .slice(0, 5)
              .map((r) => (
                <ReleaseCard key={r.id} release={r} artistName={artist?.name} />
              ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ReleasePage({ params }: PageProps<"/releases/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mt-6 space-y-10">
          <Skeleton className="h-96 w-full rounded-[2.5rem]" />
          <RowsSkeleton rows={6} />
        </div>
      }
    >
      <ReleaseView params={params} />
    </Suspense>
  );
}
