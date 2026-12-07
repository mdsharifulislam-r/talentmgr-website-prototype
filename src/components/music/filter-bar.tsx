import Link from "next/link";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

/** URL-driven filters (works without JS; ready for server-side filtering). */
export function FilterBar({ basePath, genres, active, sort, q }: { basePath: string; genres: string[]; active?: string; sort: string; q?: string }) {
  const href = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { genre: active, sort, q, ...params };
    Object.entries(merged).forEach(([k, v]) => v && v !== "All" && sp.set(k, v));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {["All", ...genres].map((g) => {
          const isActive = (active ?? "All") === g;
          return (
            <Link
              key={g}
              href={href({ genre: g === "All" ? undefined : g })}
              scroll={false}
              className={cn("shrink-0 rounded-full border px-4 py-1.5 text-sm transition", isActive ? "border-coral-400 bg-coral-500/15 text-coral-300" : "border-white/10 text-mist hover:border-white/25 hover:text-cream")}
            >
              {g}
            </Link>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <form action={basePath} className="relative">
          {active && <input type="hidden" name="genre" value={active} />}
          <input type="hidden" name="sort" value={sort} />
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mist" />
          <input name="q" defaultValue={q} placeholder="Filter by title…" className="field h-9 w-52 rounded-full pl-10 text-xs" />
        </form>
        <div className="flex rounded-full border border-white/10 p-0.5 text-xs">
          {(["new", "popular"] as const).map((s) => (
            <Link key={s} href={href({ sort: s })} scroll={false} className={cn("rounded-full px-3 py-1.5 capitalize", sort === s ? "bg-cream text-ink-950" : "text-mist")}>
              {s}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
