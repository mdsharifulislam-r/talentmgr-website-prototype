import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${siteConfig.name} home`}>
      <span className="relative grid size-8 place-items-center rounded-xl bg-cream">
        <span className="absolute inset-1.5 rounded-md border-2 border-ink-950" />
        <span className="size-2 rounded-full bg-coral-500" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight">{siteConfig.name}</span>
    </Link>
  );
}
