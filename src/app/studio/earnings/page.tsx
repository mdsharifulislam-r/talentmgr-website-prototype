"use client";

import { Clock, DollarSign, Info, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable, type Column } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { BarChart } from "@/components/ui/charts";
import { useArtistId } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { studioService } from "@/services";
import { money } from "@/lib/utils";
import type { ContributorEarning } from "@/types";

export default function EarningsPage() {
  const artistId = useArtistId();
  const { data, loading } = useAsync(() => studioService.getEarnings(artistId), [artistId]);
  const rows = data ?? [];

  const sum = (f: (e: ContributorEarning) => boolean) => rows.filter(f).reduce((t, e) => t + e.amount, 0);
  const total = sum(() => true);
  const paid = sum((e) => e.status === "paid");
  const pending = sum((e) => e.status !== "paid");

  const byRelease = Object.values(
    rows.reduce<Record<string, { label: string; value: number }>>((acc, e) => {
      acc[e.releaseTitle] ??= { label: e.releaseTitle, value: 0 };
      acc[e.releaseTitle].value += e.amount;
      return acc;
    }, {}),
  );

  const columns: Column<ContributorEarning>[] = [
    { key: "release", header: "Release", cell: (e) => <span className="font-medium">{e.releaseTitle}</span> },
    { key: "role", header: "Role", cell: (e) => <span className="text-mist">{e.role}</span> },
    { key: "pct", header: "Share", className: "text-right", cell: (e) => <span className="tabular-nums">{e.percentage}%</span> },
    { key: "gross", header: "Eligible revenue", className: "text-right", cell: (e) => <span className="tabular-nums text-mist">{money(e.grossRevenue)}</span> },
    { key: "amount", header: "Your earnings", className: "text-right", cell: (e) => <span className="font-semibold tabular-nums">{money(e.amount)}</span> },
    { key: "status", header: "Status", cell: (e) => <StatusBadge status={e.status} /> },
    { key: "period", header: "Period", cell: (e) => <span className="text-mist">{e.period}</span> },
  ];

  return (
    <>
      <PageHeader title="Earnings" light="& payouts" description="Calculated from recorded eligible revenue and your approved split sheets." />

      <div className="grid gap-4 sm:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)
        ) : (
          <>
            <StatCard label="Total eligible earnings" value={money(total)} icon={DollarSign} accent="gold" />
            <StatCard label="Paid out" value={money(paid)} icon={Wallet} accent="mint" />
            <StatCard label="Pending / processing" value={money(pending)} icon={Clock} accent="violet" />
          </>
        )}
      </div>

      <div className="mt-6 flex gap-3 rounded-3xl border border-white/8 bg-white/[0.03] px-5 py-4 text-sm text-mist">
        <Info className="mt-0.5 size-4 shrink-0 text-violet-300" />
        <p>
          Mixtapes are for discovery and don&apos;t generate royalty payments in this version. Earnings come from eligible special collaborations, and payouts depend on verified revenue records, applicable agreements and your payment details.
        </p>
      </div>

      {byRelease.length > 0 && (
        <Card className="mt-6">
          <CardHeader title="By release" description="Your share of eligible collaboration revenue" />
          <BarChart data={byRelease} height={200} format={(n) => money(n, 0)} />
        </Card>
      )}

      <div className="mt-6">
        <h2 className="mb-3 font-display text-xl font-semibold">Earning records</h2>
        {loading ? (
          <RowsSkeleton />
        ) : rows.length ? (
          <DataTable columns={columns} rows={rows} rowKey={(e) => e.id} />
        ) : (
          <EmptyState icon={DollarSign} title="No earnings yet" description="Once a collaboration you're part of earns eligible revenue, it will show up here." />
        )}
      </div>
    </>
  );
}
