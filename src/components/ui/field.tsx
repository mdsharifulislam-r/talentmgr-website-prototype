import { cn } from "@/lib/utils";

export function Field({ label, hint, error, children, className }: { label?: string; hint?: React.ReactNode; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs text-coral-400">{error}</span> : hint ? <span className="mt-1 block text-xs text-mist">{hint}</span> : null}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm">
      <span className={cn("relative h-6 w-11 rounded-full transition", checked ? "bg-coral-500" : "bg-white/15")}>
        <span className={cn("absolute top-1 size-4 rounded-full bg-cream transition-all", checked ? "left-6" : "left-1")} />
      </span>
      {label}
    </button>
  );
}
