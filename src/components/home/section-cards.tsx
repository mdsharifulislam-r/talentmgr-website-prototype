import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Crown, Handshake, Sprout } from "lucide-react";
import { IMG, unsplash } from "@/lib/images";

const sections = [
  { href: "/emerging", n: "01", title: "Emerging", light: "Artists", body: "Mixtapes from independent talent, in a space where they don't compete with the majors for attention.", img: IMG.mic, icon: Sprout, tag: "Free" },
  { href: "/major", n: "02", title: "Major", light: "Artists", body: "The full catalog from established names  unlocked with Premium.", img: IMG.lights, icon: Crown, tag: "Premium" },
  { href: "/collaborations", n: "03", title: "Special", light: "Collabs", body: "Major × independent records, backed by documented split sheets and transparent revenue sharing.", img: IMG.studio, icon: Handshake, tag: "Premium" },
];

export function SectionCards() {
  return (
    <section className="grid gap-5 md:grid-cols-3">
      {sections.map((s) => (
        <Link data-reveal key={s.href} href={s.href} className="spotlight group relative isolate overflow-hidden rounded-[2rem] border border-white/8 p-6 transition duration-500 hover:-translate-y-1.5 hover:border-white/20">
          <Image src={unsplash(s.img, 700, 500)} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="-z-10 object-cover opacity-25 transition duration-700 group-hover:scale-105 group-hover:opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink-900/70 to-ink-900" />
          <div className="flex items-center justify-between">
            <span className="font-display text-sm text-mist">{s.n}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-[10px] font-medium tracking-widest uppercase">
              <s.icon className="size-3 text-coral-300" /> {s.tag}
            </span>
          </div>
          <h3 className="mt-16 font-display text-3xl">
            <span className="font-bold">{s.title}</span> <span className="font-extralight italic">{s.light}</span>
          </h3>
          <p className="mt-2 text-sm text-mist">{s.body}</p>
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase">
            Enter <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </section>
  );
}
