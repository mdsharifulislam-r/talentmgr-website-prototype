import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Crown, MessagesSquare, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { communityService } from "@/services";
import { siteConfig } from "@/config/site";
import { IMG, unsplash } from "@/lib/images";
import { compact } from "@/lib/utils";

/** Live rooms preview; streamed in under the static banner copy. */
export async function TalkTheDropRooms() {
  const rooms = (await communityService.getRooms()).slice(0, 3);
  return (
    <ul className="grid gap-3">
      {rooms.map((r) => (
        <li key={r.id} data-reveal="right">
          <Link href="/community" className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-ink-950/50 p-2.5 pr-4 backdrop-blur transition hover:border-white/20 hover:bg-ink-950/70">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
              <Image src={r.cover} alt="" fill sizes="48px" className="object-cover transition duration-500 group-hover:scale-110" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 truncate text-sm font-medium">
                # {r.name}
                {r.premiumOnly && <Crown className="size-3 shrink-0 text-gold-400" />}
              </span>
              <span className="block truncate text-xs text-mist">{r.topic}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 text-[11px] text-mist">
              <Users className="size-3" /> {compact(r.members)}
            </span>
            <ArrowRight className="size-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Prominent home-page entry point to the live discussion rooms. */
export function TalkTheDrop({ rooms }: { rooms: React.ReactNode }) {
  return (
    <section data-reveal className="spotlight relative isolate mt-16 overflow-hidden rounded-[2rem] border border-white/10 p-6 md:p-10">
      <Image src={unsplash(IMG.crowd, 1400, 700)} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink-900 via-ink-900/90 to-violet-950/60" />
      <div className="aurora pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-violet-500/20 blur-[100px]" />

      <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-mint-400/10 px-3 py-1 text-[10px] font-semibold tracking-[0.25em] text-mint-400 uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-mint-400" /> Live now
          </span>
          <h2 className="mt-4 font-display text-4xl leading-tight md:text-5xl">
            <MessagesSquare className="mr-3 inline size-8 align-[-0.1em] text-violet-300 md:size-10" />
            <span className="font-black">Talk</span> <span className="font-extralight italic">the drop</span>
          </h2>
          <p className="mt-3 max-w-md text-sm text-mist md:text-base">
            Live rooms where listeners and artists discuss upcoming releases together, in real time.
          </p>

          {/* the client's "be mindful" notice, visible before anyone enters */}
          <div className="mt-5 flex max-w-md gap-3 rounded-2xl border border-gold-400/25 bg-gold-400/[0.07] p-4">
            <BriefcaseBusiness className="mt-0.5 size-5 shrink-0 text-gold-400" />
            <p className="text-xs leading-relaxed text-cream/85">
              <span className="font-semibold text-gold-400">Industry ears in the room.</span> {siteConfig.roomNotice.body}
            </p>
          </div>

          <ButtonLink href="/community" className="mt-6">
            Join the conversation <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
        {rooms}
      </div>
    </section>
  );
}
