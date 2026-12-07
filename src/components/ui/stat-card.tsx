import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, change, icon: Icon, accent = "coral", hint }: { label: string; value: React.ReactNode; change?: number; icon?: LucideIcon; accent?: "coral" | "violet" | "mint" | "gold"; hint?: string }) {
  const accents = {
    coral: "from-coral-500/25 text-coral-300",
    violet: "from-violet-500/25 text-violet-300",
    mint: "from-mint-400/20 text-mint-400",
    gold: "from-gold-400/20 text-gold-400",
  };
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/8 bg-ink-850/70 p-5">
      <div className={cn("pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-gradient-to-br to-transparent blur-2xl", accents[accent])} />
      <div className="flex items-start justify-between">
        <p className="text-sm text-mist">{label}</p>
        {Icon && (
          <span className={cn("grid size-9 place-items-center rounded-xl bg-white/5", accents[accent].split(" ")[1])}>
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {change !== undefined && (
          <span className={cn("flex items-center gap-1", change >= 0 ? "text-mint-400" : "text-coral-400")}>
            {change >= 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {Math.abs(change)}%
          </span>
        )}
        {hint && <span className="text-mist">{hint}</span>}
      </div>
    </div>
  );
}
