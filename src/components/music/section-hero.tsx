import Image from "next/image";
import { unsplash } from "@/lib/images";

export function SectionHero({ eyebrow, bold, light, description, image, children }: { eyebrow: string; bold: string; light: string; description: string; image: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate mt-6 overflow-hidden rounded-[2.5rem] border border-white/8 px-6 py-14 md:px-12 md:py-20">
      <Image src={unsplash(image, 1600, 700)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900 via-ink-900/85 to-ink-900/20" />
      <p className="text-xs font-medium tracking-[0.3em] text-coral-400 uppercase">{eyebrow}</p>
      <h1 className="mt-3 font-display text-5xl leading-none md:text-7xl">
        <span className="font-black">{bold}</span> <span className="font-extralight italic">{light}</span>
      </h1>
      <p className="mt-4 max-w-xl text-sm text-mist md:text-base">{description}</p>
      {children && <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>}
    </section>
  );
}
