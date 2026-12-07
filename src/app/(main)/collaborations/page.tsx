import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, FileSignature, Handshake, Mic2 } from "lucide-react";
import { SectionHero } from "@/components/music/section-hero";
import { PremiumNotice } from "@/components/music/premium-notice";
import { PlayButton } from "@/components/music/play-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogService } from "@/services";
import { IMG } from "@/lib/images";
import { compact, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Special Collaborations" };

async function CollabList() {
  const [collabs, artists] = await Promise.all([catalogService.getReleases({ section: "collab" }), catalogService.getArtists()]);
  const get = (id: string) => artists.find((a) => a.id === id);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {collabs.map((r) => {
        const major = get(r.artistId);
        const featured = (r.featuredArtistIds ?? []).map(get).filter(Boolean);
        return (
          <article key={r.id} className="group overflow-hidden rounded-[2rem] border border-white/8 bg-ink-850/60 transition hover:border-white/20">
            <Link href={`/releases/${r.id}`} className="relative block aspect-[16/9]">
              <Image src={r.artwork.replace("w=600&h=600", "w=1000&h=560")} alt={r.title} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
              <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl font-bold">{r.title}</h3>
                  <p className="text-sm text-cream/75">{r.genre} · {formatDate(r.releasedAt)}</p>
                </div>
                <PlayButton release={r} />
              </div>
            </Link>
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-3">
                {[major, ...featured].map((a, i) =>
                  a ? (
                    <Link key={a.id} href={`/artists/${a.id}`} className="flex items-center gap-2 rounded-full border border-white/10 py-1 pr-3 pl-1 text-xs transition hover:border-white/30">
                      <span className="relative size-7 overflow-hidden rounded-full">
                        <Image src={a.avatar} alt="" fill sizes="28px" className="object-cover" />
                      </span>
                      {a.name}
                      <span className={i === 0 ? "text-gold-400" : "text-mint-400"}>{i === 0 ? "Major" : "Emerging"}</span>
                    </Link>
                  ) : null,
                )}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-4 text-xs text-mist">
                <span className="flex items-center gap-1.5 text-mint-400">
                  <BadgeCheck className="size-4" /> Split sheet approved
                </span>
                <span>{compact(r.plays)} plays</span>
                <span>{r.trackIds.length} track{r.trackIds.length > 1 ? "s" : ""}</span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function CollaborationsPage() {
  return (
    <>
      <SectionHero eyebrow="03 · Special feature" bold="Special" light="Collaborations" image={IMG.studio} description="Records that bridge major and independent artists. Every release is backed by a documented split sheet  contributors, roles and agreed percentages  approved before it goes live.">
        <ButtonLink href="/studio/collaborations">
          <Handshake className="size-4" /> Start a collaboration
        </ButtonLink>
      </SectionHero>
      <PremiumNotice what="special collaborations" />

      <section className="mt-16">
        <SectionHeading bold="Now" light="streaming" />
        <Suspense fallback={<div className="grid gap-6 md:grid-cols-2"><Skeleton className="aspect-[16/11]" /><Skeleton className="aspect-[16/11]" /></div>}>
          <CollabList />
        </Suspense>
      </section>

      <section className="mt-24">
        <SectionHeading bold="How" light="it works" />
        <ol className="grid gap-5 md:grid-cols-4">
          {[
            { icon: Handshake, t: "Invite", d: "A major artist invites an emerging artist  or vice versa  from their studio." },
            { icon: Mic2, t: "Create", d: "Record together. Upload the track and contributor details." },
            { icon: FileSignature, t: "Split sheet", d: "List every contributor, role and percentage. It must total exactly 100%." },
            { icon: BadgeCheck, t: "Approve & release", d: "All contributors approve, the admin reviews, and the collab goes live." },
          ].map((s, i) => (
            <li key={s.t} className="rounded-3xl border border-white/8 p-6">
              <div className="flex items-center justify-between">
                <s.icon className="size-6 text-coral-300" />
                <span className="font-display text-3xl font-extralight text-mist/50">0{i + 1}</span>
              </div>
              <p className="mt-6 font-display text-xl font-semibold">{s.t}</p>
              <p className="mt-1 text-sm text-mist">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-xs text-mist">
          A split sheet documents revenue sharing between contributors. It does not replace master-recording permissions, publishing rights or sample clearances.
        </p>
      </section>
    </>
  );
}
