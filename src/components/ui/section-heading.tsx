import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Display heading in the reference style: a heavy serif word paired with a light one.
 * <SectionHeading bold="Most Popular" light="this week" />
 */
export function SectionHeading({ bold, light, eyebrow, href, linkLabel = "See all", className }: { bold: string; light?: string; eyebrow?: string; href?: string; linkLabel?: string; className?: string }) {
  return (
    <div data-reveal className={cn("mb-6 flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && <p className="mb-2 text-xs font-medium tracking-[0.25em] text-coral-400 uppercase">{eyebrow}</p>}
        <h2 className="font-display text-3xl leading-tight md:text-4xl">
          <span className="font-bold">{bold}</span> {light && <span className="font-extralight italic">{light}</span>}
        </h2>
      </div>
      {href && (
        <Link href={href} className="group flex shrink-0 items-center gap-2 text-xs font-medium tracking-widest text-mist uppercase transition hover:text-cream">
          {linkLabel}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
