import { cn } from "@/lib/utils";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-3xl border border-white/8 bg-ink-850/70 p-5 backdrop-blur", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div>
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-mist">{description}</p>}
      </div>
      {action}
    </div>
  );
}
