import { cn } from "@/lib/utils";

type Tone = "neutral" | "coral" | "violet" | "mint" | "gold" | "danger";
const tones: Record<Tone, string> = {
  neutral: "bg-white/8 text-mist border-white/10",
  coral: "bg-coral-500/15 text-coral-300 border-coral-500/25",
  violet: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  mint: "bg-mint-400/12 text-mint-400 border-mint-400/25",
  gold: "bg-gold-400/12 text-gold-400 border-gold-400/25",
  danger: "bg-red-500/15 text-red-300 border-red-500/30",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Maps any workflow status string to a coloured badge. */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, Tone> = {
    approved: "mint", active: "mint", paid: "mint", verified: "mint", released: "mint", resolved: "mint", accepted: "mint",
    pending: "gold", pending_approval: "gold", in_review: "gold", reviewing: "gold", processing: "gold", scheduled: "violet", invited: "violet", trialing: "violet", open: "coral",
    rejected: "danger", failed: "danger", removed: "danger", suspended: "danger", declined: "danger", past_due: "danger",
    draft: "neutral", expired: "neutral", dismissed: "neutral", unverified: "neutral", canceled: "neutral", refunded: "neutral",
  };
  return <Badge tone={map[status] ?? "neutral"}>{status.replace(/_/g, " ")}</Badge>;
}
