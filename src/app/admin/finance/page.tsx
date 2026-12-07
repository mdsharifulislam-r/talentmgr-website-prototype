"use client";

import { useMemo, useState } from "react";
import { Crown, Handshake, Megaphone, Wallet } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable } from "@/components/ui/table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { money } from "@/lib/utils";
import type { ContributorEarning } from "@/types";

const PERIODS = ["2026-11", "2026-10", "2026-09"];
const nextStatus: Record<ContributorEarning["status"], ContributorEarning["status"] | null> = { pending: "processing", processing: "paid", paid: null };

export default function AdminFinancePage() {
  const toast = useToast();
  const [period, setPeriod] = useState("2026-11");
  const revenue = useAsync(() => adminService.getRevenue(period), [period]);
  const earnings = useAsync(() => adminService.getContributorEarnings(period), [period]);

  const sums = useMemo(() => {
    const s = { subscription: 0, promotion: 0, collaboration: 0 };
    revenue.data?.forEach((r) => (s[r.source] += r.amount));
    return s;
  }, [revenue.data]);
  const owed = earnings.data?.filter((e) => e.status !== "paid").reduce((t, e) => t + e.amount, 0) ?? 0;

  async function advance(e: ContributorEarning) {
    const ns = nextStatus[e.status];
    if (!ns) return;
    earnings.setData((d) => d?.map((x) => (x.id === e.id ? { ...x, status: ns } : x)));
    try {
      await adminService.markPayout(e.id, ns);
      toast(`${e.contributorName}: payout ${ns}`);
    } catch {
      earnings.setData((d) => d?.map((x) => (x.id === e.id ? e : x)));
      toast("Couldn't update payout", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Finance"
        light="records"
        description="Eligible revenue and contributor earnings calculated from approved split sheets."
        actions={
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="field w-40" aria-label="Period">
            {PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Subscription revenue" value={money(sums.subscription, 0)} icon={Crown} accent="gold" />
        <StatCard label="Promotion revenue" value={money(sums.promotion, 0)} icon={Megaphone} accent="coral" />
        <StatCard label="Eligible collab revenue" value={money(sums.collaboration, 0)} icon={Handshake} accent="violet" />
        <StatCard label="Outstanding payouts" value={money(owed, 0)} icon={Wallet} accent="mint" />
      </div>

      <Card className="mt-6">
        <CardHeader title="Revenue records" description={`Period ${period}`} />
        {revenue.loading ? (
          <RowsSkeleton rows={4} />
        ) : (
          <DataTable
            rows={revenue.data ?? []}
            rowKey={(r) => r.id}
            columns={[
              { key: "src", header: "Source", cell: (r) => <Badge tone={r.source === "subscription" ? "gold" : r.source === "promotion" ? "coral" : "violet"}>{r.source}</Badge> },
              { key: "desc", header: "Description", cell: (r) => r.description },
              { key: "period", header: "Period", cell: (r) => <span className="text-mist">{r.period}</span> },
              { key: "amt", header: "Amount", className: "text-right", cell: (r) => <span className="font-medium tabular-nums">{money(r.amount)}</span> },
            ]}
          />
        )}
      </Card>

      <Card className="mt-6">
        <CardHeader title="Contributor earnings" description="Gross eligible revenue × approved split percentage" />
        {earnings.loading ? (
          <RowsSkeleton rows={5} />
        ) : (
          <DataTable
            rows={earnings.data ?? []}
            rowKey={(e) => e.id}
            columns={[
              { key: "who", header: "Contributor", cell: (e) => <span className="font-medium">{e.contributorName}</span> },
              { key: "rel", header: "Release", cell: (e) => e.releaseTitle },
              { key: "role", header: "Role", cell: (e) => <span className="text-mist">{e.role}</span> },
              { key: "calc", header: "Calculation", cell: (e) => <span className="text-xs text-mist tabular-nums">{money(e.grossRevenue, 0)} × {e.percentage}%</span> },
              { key: "amt", header: "Amount", cell: (e) => <span className="font-medium tabular-nums">{money(e.amount)}</span> },
              { key: "status", header: "Status", cell: (e) => <StatusBadge status={e.status} /> },
              {
                key: "act",
                header: "",
                className: "text-right",
                cell: (e) => nextStatus[e.status] && (
                  <Button size="sm" variant="outline" onClick={() => advance(e)}>
                    Mark {nextStatus[e.status]}
                  </Button>
                ),
              },
            ]}
          />
        )}
        <p className="mt-4 text-xs text-mist">Payout amounts are estimates based on recorded eligible revenue. Actual royalty payments depend on verified revenue and applicable agreements.</p>
      </Card>
    </>
  );
}
