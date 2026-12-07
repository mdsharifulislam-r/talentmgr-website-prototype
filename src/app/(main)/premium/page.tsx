import type { Metadata } from "next";
import { Suspense } from "react";
import { Check, Crown, Minus } from "lucide-react";
import { CheckoutButton } from "@/components/music/checkout-button";
import { Skeleton } from "@/components/ui/skeleton";
import { billingService } from "@/services";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Premium plans" };

async function Plans() {
  const plans = await billingService.getPlans();
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => (
        <div
          key={p.id}
          className={cn(
            "relative flex flex-col rounded-[2rem] border p-7",
            p.highlighted ? "border-transparent bg-gradient-to-b from-coral-500/25 via-ink-850 to-ink-850 ring-2 ring-coral-400/60" : "border-white/10 bg-ink-850/60",
          )}
        >
          {p.highlighted && <span className="absolute -top-3 left-7 rounded-full bg-coral-500 px-3 py-1 text-[10px] font-semibold tracking-widest text-ink-950 uppercase">Most popular</span>}
          <p className="flex items-center gap-2 font-display text-xl font-semibold">
            {p.price > 0 && <Crown className="size-4 text-gold-400" />} {p.name}
          </p>
          <p className="mt-1 text-sm text-mist">{p.tagline}</p>
          <p className="mt-6 font-display">
            <span className="text-5xl font-black">${p.price % 1 === 0 ? p.price : p.price.toFixed(2)}</span>
            <span className="text-sm text-mist"> / {p.interval}</span>
          </p>
          <ul className="my-7 flex-1 space-y-3 text-sm">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-mint-400" /> {f}
              </li>
            ))}
          </ul>
          <CheckoutButton planId={p.id} price={p.price} highlighted={p.highlighted} />
        </div>
      ))}
    </div>
  );
}

const rows: [string, boolean, boolean][] = [
  ["Emerging-artist mixtapes", true, true],
  ["Follow artists, likes & playlists", true, true],
  ["Public community rooms", true, true],
  ["Major-artist catalog", false, true],
  ["Special collaboration releases", false, true],
  ["Premium listening parties", false, true],
  ["Early access to drops", false, true],
];

const faqs = [
  ["Can I cancel anytime?", "Yes. Cancel from Account & billing  you keep Premium until the end of the current period."],
  ["Do emerging artists get paid from mixtapes?", "Mixtapes are for discovery and promotion in this first version. Special collaborations share eligible revenue according to approved split sheets."],
  ["Which payment methods are supported?", "Major cards and wallets, depending on your country. Payments are processed securely by our payment partner."],
];

export default function PremiumPage() {
  return (
    <div className="pt-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium tracking-[0.3em] text-coral-400 uppercase">Plans</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl">
          <span className="font-black">Hear</span> <span className="font-extralight italic">everything</span>
        </h1>
        <p className="mt-4 text-mist">Emerging artists are always free. Go Premium to unlock major releases and exclusive collaborations.</p>
      </div>

      <div className="mt-14">
        <Suspense fallback={<div className="grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[30rem]" />)}</div>}>
          <Plans />
        </Suspense>
      </div>

      <section className="mx-auto mt-24 max-w-3xl">
        <h2 className="mb-6 font-display text-3xl"><span className="font-bold">Compare</span> <span className="font-extralight italic">plans</span></h2>
        <div className="overflow-hidden rounded-3xl border border-white/8">
          <div className="grid grid-cols-[1fr_6rem_6rem] bg-white/[0.03] px-5 py-3 text-xs tracking-wider text-mist uppercase">
            <span>Feature</span><span className="text-center">Free</span><span className="text-center">Premium</span>
          </div>
          {rows.map(([f, free, prem]) => (
            <div key={f} className="grid grid-cols-[1fr_6rem_6rem] border-t border-white/5 px-5 py-3.5 text-sm">
              <span>{f}</span>
              <span className="grid place-items-center">{free ? <Check className="size-4 text-mint-400" /> : <Minus className="size-4 text-mist/40" />}</span>
              <span className="grid place-items-center">{prem ? <Check className="size-4 text-mint-400" /> : <Minus className="size-4 text-mist/40" />}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-3xl">
        <h2 className="mb-6 font-display text-3xl"><span className="font-bold">Questions</span></h2>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-white/8 px-5 py-4 open:bg-white/[0.02]">
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                <span className="flex items-center justify-between">{q}<span className="text-mist transition group-open:rotate-45">+</span></span>
              </summary>
              <p className="mt-3 text-sm text-mist">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
