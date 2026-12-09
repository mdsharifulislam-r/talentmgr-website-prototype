import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/types";

/** Numbered serif genre list  reveals artwork on hover (from the reference). */
export function CategoryList({ categories }: { categories: Category[] }) {
  return (
    <ul className="divide-y divide-white/8 border-y border-white/8">
      {categories.map((c, i) => (
        <li key={c.id} data-reveal="left">
          <Link href={`/emerging?genre=${encodeURIComponent(c.name)}`} className="group relative flex items-center gap-5 py-4 md:py-5">
            <span className="w-8 font-display text-sm text-mist">{String(i + 1).padStart(2, "0")}</span>
            <span className="font-display text-3xl font-extralight text-mist/70 transition-all duration-300 group-hover:font-semibold group-hover:text-cream md:text-4xl">{c.name}</span>
            <ArrowRight className="size-6 -translate-x-3 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            <span className="ml-auto text-xs text-mist">{c.releaseCount} releases</span>
            <span className="pointer-events-none absolute top-1/2 right-28 hidden size-24 -translate-y-1/2 scale-75 rotate-6 overflow-hidden rounded-2xl opacity-0 shadow-2xl transition duration-300 group-hover:scale-100 group-hover:opacity-100 md:block">
              <Image src={c.image} alt="" fill sizes="96px" className="object-cover" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
