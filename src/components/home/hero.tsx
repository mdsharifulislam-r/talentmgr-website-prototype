import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play, Sparkles } from "lucide-react";
import { IMG, unsplash } from "@/lib/images";

function RotatingBadge() {
  return (
    <div className="relative grid size-24 place-items-center rounded-full bg-ink-900/90 ring-1 ring-white/10 backdrop-blur md:size-28">
      <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow">
        <defs>
          <path id="circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text className="fill-cream text-[9.5px] tracking-[0.32em] uppercase">
          <textPath href="#circle">new drops · every friday · </textPath>
        </text>
      </svg>
      <span className="grid size-10 place-items-center rounded-full bg-coral-500 text-ink-950">
        <Sparkles className="size-5" />
      </span>
    </div>
  );
}

function Waveform() {
  const bars = [6, 14, 9, 18, 12, 20, 8, 16, 11, 19, 7, 13, 17, 10];
  return (
    <span className="flex h-5 items-center gap-[3px]" aria-hidden>
      {bars.map((h, i) => (
        <span key={i} className="w-[2px] rounded-full bg-cream/80" style={{ height: h }} />
      ))}
    </span>
  );
}

/** A word that slides up from behind a mask; `d` is the delay in ms. */
function W({ children, d, className }: { children: React.ReactNode; d: number; className?: string }) {
  return (
    <span className="mask">
      <span className={className} style={{ "--d": `${d}ms` } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function Hero() {
  return (
    <section className="relative pt-10 pb-16 md:pt-16">
      {/* drifting aurora glow */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[38rem]">
        <div className="aurora absolute top-0 left-[10%] size-[28rem] rounded-full bg-coral-500/20 blur-[110px]" />
        <div className="aurora absolute top-24 right-[5%] size-[32rem] rounded-full bg-violet-500/20 blur-[120px] [animation-delay:-9s]" />
      </div>

      {/* headline row 1 */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <h1 className="font-display text-[13vw] leading-[0.9] font-black tracking-tight sm:text-7xl lg:text-[6.5rem]">
          <W d={100}>Where</W> <W d={220}>emerging</W>
        </h1>
        <div className="enter flex items-center gap-3" style={delay(550)}>
          <Link href="/emerging" className="rounded-full border border-white/30 px-6 py-3 text-xs font-medium tracking-[0.2em] uppercase transition hover:border-cream hover:bg-white/5">
            Explore
          </Link>
          <Link href="/emerging" className="flex items-center gap-4 rounded-full border border-white/30 py-1.5 pr-1.5 pl-5 transition hover:border-cream">
            <Waveform />
            <span className="grid size-10 place-items-center rounded-full bg-cream text-ink-950">
              <Play className="ml-0.5 size-4 fill-current" />
            </span>
          </Link>
        </div>
      </div>

      {/* headline row 2 */}
      <div className="mt-2 flex flex-col-reverse gap-6 md:flex-row md:items-end md:justify-between">
        <div className="enter max-w-sm" style={delay(700)}>
          <p className="text-sm leading-relaxed text-mist">
            A home for independent sound. Stream mixtapes from rising artists, unlock major releases with Premium, and hear collaborations built on transparent splits.
          </p>
          <div className="mt-5 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-coral-500 to-coral-400 py-1.5 pr-5 pl-1.5 text-ink-950">
            <div className="flex -space-x-3">
              {[IMG.p1, IMG.p7, IMG.p3].map((id) => (
                <span key={id} className="relative size-9 overflow-hidden rounded-full ring-2 ring-coral-400">
                  <Image src={unsplash(id, 80, 80)} alt="" fill sizes="36px" className="object-cover" />
                </span>
              ))}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold">1.2k+</p>
              <p className="text-[10px] opacity-80">independent artists releasing</p>
            </div>
          </div>
        </div>
        <h2 className="font-display text-[13vw] leading-[0.9] tracking-tight sm:text-7xl lg:text-[6.5rem]">
          <W d={340} className="font-extralight italic">artists</W> <W d={460} className="text-gradient font-black">Rise</W>
        </h2>
      </div>

      {/* visual composition */}
      <div className="relative mt-12 grid grid-cols-12 items-end gap-4 md:mt-16">
        {/* left: avatar + half-moon */}
        <div className="enter col-span-12 hidden items-end gap-0 md:col-span-3 md:flex" style={delay(900)} data-parallax="0.08">
          <div className="relative size-36 animate-float overflow-hidden rounded-full bg-violet-400/40 ring-4 ring-ink-900 lg:size-44">
            <Image src={unsplash(IMG.p11, 400, 400)} alt="Listener with headphones" fill sizes="176px" className="object-cover" />
          </div>
          <div className="h-36 w-18 rounded-r-full bg-violet-500 lg:h-44 lg:w-22" />
          <svg viewBox="0 0 120 80" className="mb-auto ml-2 w-24 text-mist/50" fill="none" aria-hidden>
            <path d="M5 60 C 30 5, 60 90, 80 30 S 115 20, 115 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* center: arched portrait on coral */}
        <div className="enter-zoom relative col-span-12 mx-auto w-full max-w-sm md:col-span-5 md:max-w-none" style={delay(650)}>
          <div className="absolute -top-10 -left-6 z-10 md:-left-12" data-parallax="-0.12">
            <RotatingBadge />
          </div>
          <div
            className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-coral-500 via-coral-400 to-coral-300"
            style={{ clipPath: "polygon(0 0, 82% 0, 100% 14%, 100% 100%, 0 100%)" }}
          >
            <Image src={unsplash(IMG.p9, 900, 1100)} alt="Artist portrait" fill priority sizes="(min-width:768px) 40vw, 90vw" className="object-cover mix-blend-luminosity opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-coral-600/50 via-transparent to-transparent" />
            <div className="glass absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl bg-ink-950/40 p-3">
              <span className="grid size-10 place-items-center rounded-full bg-cream text-ink-950">
                <Play className="ml-0.5 size-4 fill-current" />
              </span>
              <div className="min-w-0 text-sm">
                <p className="truncate font-semibold">Analog Heart</p>
                <p className="truncate text-xs text-cream/70">Sable Kim · New mixtape</p>
              </div>
            </div>
          </div>
        </div>

        {/* right: join card */}
        <div className="enter col-span-12 md:col-span-4 md:pl-6" style={delay(1000)} data-parallax="0.05">
          <Link
            href="/register"
            className="spotlight group relative block overflow-hidden rounded-[2rem] border border-white/15 p-6 transition duration-500 hover:-translate-y-1 hover:border-coral-400/60"
            style={{ clipPath: "polygon(12% 0, 100% 0, 100% 100%, 0 100%, 0 12%)" }}
          >
            <ArrowUpRight className="absolute top-5 right-5 size-6 transition group-hover:rotate-45" />
            <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-full">
              <Image src={unsplash(IMG.headphones, 400, 400)} alt="Headphones" fill sizes="160px" className="object-cover" />
            </div>
            <p className="mt-5 text-center font-display text-2xl font-bold">Join For Free</p>
            <p className="mt-1 text-center text-xs text-mist">Follow artists, build playlists, join the conversation.</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
