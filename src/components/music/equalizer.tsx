import { cn } from "@/lib/utils";

export function Equalizer({ className, paused }: { className?: string; paused?: boolean }) {
  return (
    <span className={cn("flex h-3.5 items-end gap-[2px]", className)} aria-hidden>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span
          key={i}
          className={cn("w-[3px] origin-bottom rounded-full bg-coral-400", !paused && "animate-eq")}
          style={{ height: "100%", animationDelay: `${d}s`, transform: paused ? "scaleY(0.35)" : undefined }}
        />
      ))}
    </span>
  );
}
