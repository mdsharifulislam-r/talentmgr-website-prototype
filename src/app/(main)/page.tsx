import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Crown, FileSignature, MessagesSquare, Percent, ShieldCheck } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { SectionCards } from "@/components/home/section-cards";
import { CategoryList } from "@/components/home/category-list";
import { MarqueeBand } from "@/components/home/marquee-band";
import { SectionHeading } from "@/components/ui/section-heading";
import { CardGridSkeleton, RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { ButtonLink } from "@/components/ui/button";
import { ReleaseCard, PosterCard } from "@/components/music/release-card";
import { ArtistCard } from "@/components/music/artist-card";
import { TrackList } from "@/components/music/track-list";
import { PlayButton } from "@/components/music/play-button";
import { catalogService } from "@/services";
import { IMG, unsplash } from "@/lib/images";
import type { Artist } from "@/types";

const nameOf = (artists: Artist[], id: string) => artists.find((a) => a.id === id)?.name ?? "";

async function PopularNow() {
  const [releases, artists] = await Promise.all([catalogService.getReleases({ section: "emerging", sort: "popular", limit: 6 }), catalogService.getArtists()]);
  return (
    <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
      {releases.map((r) => (
        <PosterCard key={r.id} release={r} artistName={nameOf(artists, r.artistId)} />
      ))}
    </div>
  );
}

async function TopTracks() {
  const tracks = await catalogService.getTopTracks("emerging", 6);
  return <TrackList tracks={tracks} />;
}

async function FreshMixtapes() {
  const [releases, artists] = await Promise.all([catalogService.getReleases({ section: "emerging", sort: "new", limit: 6 }), catalogService.getArtists()]);
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
      {releases.map((r) => (
        <ReleaseCard key={r.id} release={r} artistName={nameOf(artists, r.artistId)} />
      ))}
    </div>
  );
}

async function Categories() {
  const categories = await catalogService.getCategories();
  return <CategoryList categories={categories.slice(0, 6)} />;
}

async function RisingArtists() {
  const artists = await catalogService.getArtists({ tier: "emerging", limit: 6 });
  return (
    <div className="grid grid-cols-3 gap-6 md:grid-cols-6">
      {artists.map((a) => (
        <ArtistCard key={a.id} artist={a} />
      ))}
    </div>
  );
}

async function FeaturedCollab() {
  const [collabs, artists] = await Promise.all([catalogService.getReleases({ section: "collab", limit: 3 }), catalogService.getArtists()]);
  const [hero, ...rest] = collabs;
  if (!hero) return null;
  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <Link data-reveal="left" href={`/releases/${hero.id}`} className="group relative isolate col-span-3 flex min-h-80 flex-col justify-end overflow-hidden rounded-[2rem] p-7">
        <Image src={hero.artwork.replace("w=600&h=600", "w=1200&h=800")} alt={hero.title} fill sizes="(min-width:1024px) 60vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
        <span className="mb-3 w-fit rounded-full bg-gold-400/15 px-3 py-1 text-[10px] font-semibold tracking-widest text-gold-400 uppercase">Featured collaboration</span>
        <h3 className="font-display text-4xl font-bold">{hero.title}</h3>
        <p className="mt-1 text-sm text-mist">
          {nameOf(artists, hero.artistId)} Ã— {hero.featuredArtistIds?.map((id) => nameOf(artists, id)).join(" & ")}
        </p>
        <div className="mt-5 flex items-center gap-3">
          <PlayButton release={hero} />
          <span className="text-xs text-mist">Split sheet approved Â· revenue shared transparently</span>
        </div>
      </Link>
      <div className="col-span-2 grid gap-5">
        {rest.map((r) => (
          <Link data-reveal="right" key={r.id} href={`/releases/${r.id}`} className="spotlight group flex items-center gap-4 overflow-hidden rounded-[1.5rem] border border-white/8 bg-ink-850/60 p-3 transition duration-300 hover:-translate-x-1 hover:border-white/20">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl">
              <Image src={r.artwork} alt="" fill sizes="96px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-semibold">{r.title}</p>
              <p className="truncate text-xs text-mist">
                {nameOf(artists, r.artistId)} Ã— {r.featuredArtistIds?.map((id) => nameOf(artists, id)).join(" & ")}
              </p>
            </div>
            <PlayButton release={r} size="sm" />
          </Link>
        ))}
      </div>
    </div>
  );
}

async function MajorRail() {
  const [releases, artists] = await Promise.all([catalogService.getReleases({ section: "major", limit: 6 }), catalogService.getArtists()]);
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
      {releases.map((r) => (
        <ReleaseCard key={r.id} release={r} artistName={nameOf(artists, r.artistId)} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <MarqueeBand />

      <SectionCards />

      <section className="mt-24">
        <SectionHeading bold="Most Popular" light="at the moment" href="/emerging" />
        <Suspense fallback={<div className="flex gap-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] w-52 shrink-0" />)}</div>}>
          <PopularNow />
        </Suspense>
      </section>

      <section className="mt-24 grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading bold="Music" light="Category" eyebrow="Browse by sound" />
          <Suspense fallback={<RowsSkeleton rows={6} />}>
            <Categories />
          </Suspense>
        </div>
        <div>
          <SectionHeading bold="Top Tracks" light="this week" eyebrow="Emerging chart" href="/emerging" />
          <Suspense fallback={<RowsSkeleton rows={6} />}>
            <TopTracks />
          </Suspense>
        </div>
      </section>

      <section className="mt-24">
        <SectionHeading bold="Fresh" light="Mixtapes" eyebrow="Just approved" href="/emerging" />
        <Suspense fallback={<CardGridSkeleton />}>
          <FreshMixtapes />
        </Suspense>
      </section>

      <section className="mt-24">
        <SectionHeading bold="Rising" light="Artists" href="/emerging" />
        <Suspense fallback={<CardGridSkeleton />}>
          <RisingArtists />
        </Suspense>
      </section>

      <section className="mt-24">
        <SectionHeading bold="Special" light="Collaborations" eyebrow="Major Ã— Independent" href="/collaborations" />
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <FeaturedCollab />
        </Suspense>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: FileSignature, title: "Documented split sheets", body: "Every contributor, role and percentage  on record." },
            { icon: Percent, title: "Always totals 100%", body: "Collabs can't release until the split adds up and everyone approves." },
            { icon: ShieldCheck, title: "Transparent earnings", body: "Artists see eligible revenue and payout status in their studio." },
          ].map((f) => (
            <div data-reveal key={f.title} className="spotlight flex gap-4 overflow-hidden rounded-3xl border border-white/8 p-5 transition hover:border-white/20">
              <f.icon className="size-5 shrink-0 text-coral-300" />
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="mt-1 text-xs text-mist">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <SectionHeading bold="Enjoy Premiere" light="major releases" eyebrow="Premium catalog" href="/major" />
        <Suspense fallback={<CardGridSkeleton />}>
          <MajorRail />
        </Suspense>
      </section>

      {/* Community + Premium CTAs */}
      <section className="mt-24 grid gap-5 lg:grid-cols-2">
        <div data-reveal="left" className="spotlight group relative isolate overflow-hidden rounded-[2rem] border border-white/8 p-8">
          <Image src={unsplash(IMG.crowd, 1000, 600)} alt="" fill sizes="50vw" className="-z-10 object-cover opacity-30 transition duration-1000 group-hover:scale-105" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900 to-ink-900/40" />
          <MessagesSquare className="size-7 text-violet-300" />
          <h3 className="mt-6 font-display text-3xl">
            <span className="font-bold">Talk</span> <span className="font-extralight italic">the drop</span>
          </h3>
          <p className="mt-2 max-w-sm text-sm text-mist">Live rooms to discuss upcoming releases with listeners and the artists themselves.</p>
          <ButtonLink href="/community" variant="outline" className="mt-6">
            Join the conversation <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
        <div data-reveal="right" className="group relative isolate overflow-hidden rounded-[2rem] bg-linear-135/oklch from-coral-400 via-[#ec8fa6] to-violet-400 p-8 text-ink-950">
          {/* soft light blooms blend the colours together */}
          <div className="pointer-events-none absolute -top-24 -left-16 -z-10 size-72 rounded-full bg-coral-300/50 blur-3xl" />
          <div className="pointer-events-none absolute -right-16 -bottom-24 -z-10 size-80 rounded-full bg-violet-400/60 blur-3xl transition duration-1000 group-hover:scale-125" />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/10 to-transparent" />
          <Crown className="size-7" />
          <h3 className="mt-6 font-display text-3xl">
            <span className="font-black">Go Premium</span> <span className="font-light italic">for $9.99</span>
          </h3>
          <p className="mt-2 max-w-sm text-sm text-ink-950/75">Unlock every major-artist release, exclusive collaborations and premium listening parties.</p>
          <ButtonLink href="/premium" variant="secondary" className="mt-6 bg-ink-950! text-cream! hover:bg-ink-800!">
            See plans <ArrowRight className="size-4" />
          </ButtonLink>
          <div className="pointer-events-none absolute -right-10 -bottom-16 -z-10 size-64 rounded-full border-[28px] border-white/10 blur-[2px] transition duration-1000 group-hover:-translate-x-4 group-hover:-translate-y-4" />
        </div>
      </section>
    </>
  );
}
