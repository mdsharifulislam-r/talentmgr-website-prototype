import Link from "next/link";
import { Logo } from "./logo";
import { siteConfig } from "@/config/site";

const cols = [
  { title: "Discover", links: [["Emerging artists", "/emerging"], ["Major artists", "/major"], ["Special collabs", "/collaborations"], ["Search", "/search"]] },
  { title: "For artists", links: [["Artist studio", "/studio"], ["Upload a mixtape", "/studio/upload"], ["Promote a release", "/studio/promotions"], ["Get verified", "/studio/profile"]] },
  { title: "Community", links: [["Discussion rooms", "/community"], ["Premium plans", "/premium"], ["Your library", "/library"], ["Report content", "/copyright"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 pb-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-5 md:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-mist">{siteConfig.tagline} A home for independent music  discovery, collaboration and transparent splits.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title} data-reveal>
            <p className="mb-4 text-xs font-medium tracking-widest text-mist uppercase">{c.title}</p>
            <ul className="space-y-2.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-block text-cream/80 transition duration-300 hover:translate-x-1 hover:text-coral-300">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-7xl overflow-hidden px-4 md:px-8" aria-hidden>
        <p data-reveal className="text-outline text-center font-display text-[15vw] leading-[0.85] font-black tracking-tight select-none xl:text-[12rem]">
          {siteConfig.name}
        </p>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/5 px-4 pt-6 text-xs text-mist md:flex-row md:justify-between md:px-8">
        <p>© 2026 {siteConfig.name}. All rights reserved.</p>
        <div className="flex gap-5">
          <Link href="/copyright" className="hover:text-cream">Copyright & DMCA</Link>
          <Link href="#" className="hover:text-cream">Terms</Link>
          <Link href="#" className="hover:text-cream">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
