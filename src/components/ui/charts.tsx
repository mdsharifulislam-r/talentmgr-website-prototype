/**
 * Dependency-free SVG charts. Replace with Recharts/visx later if needed 
 * they take the same { label, value }[] series the API returns.
 */
import type { TimePoint } from "@/types";
import { compact } from "@/lib/utils";

export function AreaChart({ data, height = 220, color = "var(--color-coral-500)", format = compact }: { data: TimePoint[]; height?: number; color?: string; format?: (n: number) => string }) {
  const w = 600;
  const h = height;
  const pad = { t: 16, r: 8, b: 26, l: 44 };
  const max = Math.max(...data.map((d) => d.value)) * 1.1 || 1;
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${h - pad.b} L${x(0)},${h - pad.b} Z`;
  const ticks = [0, 0.5, 1].map((p) => max * p);
  const id = `g-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="white" strokeOpacity="0.06" />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-mist text-[11px]">{format(Math.round(t))}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle cx={x(i)} cy={y(d.value)} r="3.5" fill="var(--color-ink-850)" stroke={color} strokeWidth="2">
            <title>{`${d.label}: ${format(d.value)}`}</title>
          </circle>
          {(i % Math.ceil(data.length / 6) === 0 || i === data.length - 1) && (
            <text x={x(i)} y={h - 6} textAnchor="middle" className="fill-mist text-[11px]">{d.label}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ data, height = 220, format = compact }: { data: TimePoint[]; height?: number; format?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value)) || 1;
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {data.map((d, i) => (
        <div key={d.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-[11px] text-mist opacity-0 transition group-hover:opacity-100">{format(d.value)}</span>
          <div
            className="w-full rounded-t-xl bg-gradient-to-t from-violet-600/60 to-coral-400 transition group-hover:brightness-125"
            style={{ height: `${(d.value / max) * 82}%`, opacity: 0.55 + (i / data.length) * 0.45 }}
            title={`${d.label}: ${format(d.value)}`}
          />
          <span className="text-[11px] text-mist">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Horizontal share bar, used for split-sheet percentages. */
export function ShareBar({ items }: { items: { label: string; value: number }[] }) {
  const colors = ["bg-coral-500", "bg-violet-500", "bg-mint-400", "bg-gold-400", "bg-coral-300", "bg-violet-300"];
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
        {items.map((it, i) => (
          <div key={it.label + i} className={colors[i % colors.length]} style={{ width: `${Math.min(100, it.value)}%` }} title={`${it.label}: ${it.value}%`} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist">
        {items.map((it, i) => (
          <span key={it.label + i} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${colors[i % colors.length]}`} />
            {it.label} <span className="text-cream">{it.value}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
