"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CalendarClock, Check, Megaphone, X } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { compact, formatDate, money } from "@/lib/utils";
import type { CampaignStatus, PromoCampaign } from "@/types";

type Tab = "all" | CampaignStatus;

export default function AdminPromotionsPage() {
  return (
    <AdminOnly>
      <PromosInner />
    </AdminOnly>
  );
}

function PromosInner() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getCampaigns(), []);
  const [tab, setTab] = useState<Tab>("all");
  const [preview, setPreview] = useState<PromoCampaign | null>(null);
  const all = useMemo(() => data ?? [], [data]);
  const rows = tab === "all" ? all : all.filter((c) => c.status === tab);
  const shown = preview ?? all.find((c) => c.status === "active") ?? all[0];

  const totals = all.reduce((t, c) => ({ budget: t.budget + c.budget, imp: t.imp + c.impressions, clicks: t.clicks + c.clicks }), { budget: 0, imp: 0, clicks: 0 });

  async function setStatus(c: PromoCampaign, status: CampaignStatus) {
    try {
      await adminService.reviewCampaign(c.id, status);
      setData((d) => d?.map((x) => (x.id === c.id ? { ...x, status } : x)));
      toast(`“${c.title}” → ${status}`);
    } catch {
      toast("Couldn't update campaign", "error");
    }
  }

  return (
    <>
      <PageHeader title="Promotional" light="placements" description="Approve, schedule and track paid banner campaigns shown across the top of the platform." />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Promo revenue" value={money(totals.budget, 0)} icon={Megaphone} accent="coral" />
        <StatCard label="Impressions" value={compact(totals.imp)} accent="violet" />
        <StatCard label="Avg. CTR" value={`${totals.imp ? ((totals.clicks / totals.imp) * 100).toFixed(1) : 0}%`} accent="mint" />
      </div>

      {shown && (
        <Card className="mb-6">
          <CardHeader title="Banner preview" description={`How “${shown.title}” appears at the top of every page`} />
          <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-coral-500 via-coral-400 to-violet-500 text-ink-950">
            <div className="flex h-10 items-center justify-center gap-3 px-4 text-xs md:text-sm">
              <span className="hidden items-center gap-1.5 rounded-full bg-ink-950/15 px-2 py-0.5 text-[10px] font-semibold tracking-widest uppercase sm:flex">
                <Megaphone className="size-3" /> Promoted
              </span>
              <p className="truncate font-medium">
                <span className="font-semibold">{shown.title}</span>
                <span className="hidden opacity-80 md:inline">  {shown.subtitle}</span>
              </p>
              <span className="shrink-0 rounded-full bg-ink-950 px-3 py-1 text-[11px] font-semibold text-cream">{shown.ctaLabel}</span>
            </div>
          </div>
        </Card>
      )}

      <Tabs
        className="mb-5 w-fit"
        value={tab}
        onChange={setTab}
        tabs={(["all", "pending", "scheduled", "active", "expired", "rejected"] as Tab[]).map((t) => ({
          value: t,
          label: t[0].toUpperCase() + t.slice(1),
          count: t === "all" ? all.length : all.filter((c) => c.status === t).length,
        }))}
      />

      {loading ? (
        <RowsSkeleton rows={5} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(c) => c.id}
          empty="No campaigns with this status."
          columns={[
            {
              key: "c",
              header: "Campaign",
              cell: (c) => (
                <button onClick={() => setPreview(c)} className="flex items-center gap-3 text-left">
                  <span className="relative h-10 w-20 shrink-0 overflow-hidden rounded-lg">
                    <Image src={c.image} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-52 truncate font-medium">{c.title}</span>
                    <span className="block max-w-52 truncate text-xs text-mist">{c.subtitle}</span>
                  </span>
                </button>
              ),
            },
            { key: "dates", header: "Runs", cell: (c) => <span className="text-xs text-mist">{formatDate(c.startsAt, { month: "short", day: "numeric" })} – {formatDate(c.endsAt, { month: "short", day: "numeric" })}</span> },
            { key: "budget", header: "Budget", cell: (c) => money(c.budget, 0) },
            { key: "status", header: "Status", cell: (c) => <StatusBadge status={c.status} /> },
            { key: "imp", header: "Impr.", cell: (c) => compact(c.impressions) },
            { key: "clicks", header: "Clicks", cell: (c) => compact(c.clicks) },
            { key: "ctr", header: "CTR", cell: (c) => (c.impressions ? `${((c.clicks / c.impressions) * 100).toFixed(1)}%` : "") },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (c) =>
                c.status === "pending" ? (
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" onClick={() => setStatus(c, "active")}><Check className="size-3.5" /> Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => setStatus(c, "scheduled")}><CalendarClock className="size-3.5" /> Schedule</Button>
                    <Button size="sm" variant="danger" onClick={() => setStatus(c, "rejected")}><X className="size-3.5" /></Button>
                  </div>
                ) : c.status === "active" || c.status === "scheduled" ? (
                  <Button size="sm" variant="ghost" onClick={() => setStatus(c, "expired")}>End now</Button>
                ) : null,
            },
          ]}
        />
      )}
    </>
  );
}
