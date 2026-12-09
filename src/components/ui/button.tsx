import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "violet" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary: "shine bg-brand-gradient text-ink-950 shadow-lg shadow-coral-500/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-coral-500/30 hover:brightness-110",
  secondary: "bg-cream text-ink-950 hover:bg-white",
  outline: "border border-white/20 text-cream hover:border-white/40 hover:bg-white/5",
  ghost: "text-mist hover:bg-white/5 hover:text-cream",
  violet: "bg-violet-500 text-white shadow-lg shadow-violet-500/25 hover:bg-violet-600",
  danger: "bg-coral-600/15 text-coral-300 border border-coral-500/30 hover:bg-coral-600/25",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-xs",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-base",
  icon: "size-10",
};

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: React.ReactNode;
}

export function buttonClass({ variant = "primary", size = "md", className }: Omit<Common, "children">) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  loading,
  children,
  ...props
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button className={buttonClass({ variant, size, className })} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, children, href, ...props }: Common & React.ComponentProps<typeof Link>) {
  return (
    <Link href={href} className={buttonClass({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}
