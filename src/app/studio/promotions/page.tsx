"use client";

import { useState } from "react";
import { Eye, Megaphone, MousePointerClick, Percent } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable, type Column } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { ImageDrop } from "@/components/studio/image-drop";
import { useArtistId } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { studioService } from "@/services";
import { compact, formatDate, money } from "@/lib/utils";
import type { PromoCampaign } from "@/types";

const BUDGETS = [
  { value: 49, label: "$49  7 days, standard rotation" },
  { value: 99, label: "$99  14 days, standard rotation" },
  { value: 199, label: "$199  14 days, priority rotation" },
  { value: 300, label: "$300  14 days, featured slot" },
];

const ctr = (c: PromoCampaign) => (c.impressions ? (c.clicks / c.impressions) * 100 : 0);

export default function PromotionsPage() {
  const artistId = useArtistId();
  const [open, setOpen] = useState(false);
  const campaigns = useAsync(() => studioService.getMyCampaigns(artistId), [artistId]);
  const rows = campaigns.data ?? [];

  const impressions = rows.reduce((t, c) => t + c.impressions, 0);
  const clicks = rows.reduce((t, c) => t + c.clicks, 0);

  const columns: Column<PromoCampaign>[] = [
    {
      key: "campaign",
      header: "Campaign",
      cell: (c) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.image} alt="" className="h-10 w-20 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="truncate font-medium">{c.title}</p>
            <p className="truncate text-xs text-mist">{c.subtitle}</p>
          </div>
        </div>
      ),
    },
    { key: "status", header: "Status", cell: (c) => <StatusBadge status={c.status} /> },
    { key: "dates", header: "Schedule", cell: (c) => <span className="text-xs whitespace-nowrap text-mist">{formatDate(c.startsAt, { month: "short", day: "numeric" })} – {formatDate(c.endsAt, { month: "short", day: "numeric" })}</span> },
    { key: "budget", header: "Budget", className: "text-right", cell: (c) => <span className="tabular-nums">{money(c.budget, 0)}</span> },
    { key: "imp", header: "Impressions", className: "text-right", cell: (c) => <span className="tabular-nums">{compact(c.impressions)}</span> },
    { key: "clicks", header: "Clicks", className: "text-right", cell: (c) => <span className="tabular-nums">{compact(c.clicks)}</span> },
    { key: "ctr", header: "CTR", className: "text-right", cell: (c) => <span className="tabular-nums text-mist">{ctr(c).toFixed(1)}%</span> },
  ];

  return (
    <>
      <PageHeader
        title="Promote"
        light="your music"
        description="Paid banner placements across the top of the platform. Every campaign is reviewed before it goes live."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Megaphone className="size-4" /> Submit campaign
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Impressions" value={compact(impressions)} icon={Eye} accent="violet" />
        <StatCard label="Clicks" value={compact(clicks)} icon={MousePointerClick} accent="coral" />
        <StatCard label="Average CTR" value={`${impressions ? ((clicks / impressions) * 100).toFixed(1) : "0.0"}%`} icon={Percent} accent="mint" />
      </div>

      <Card className="mt-6">
        <CardHeader title="Your campaigns" />
        {campaigns.loading ? (
          <RowsSkeleton rows={3} />
        ) : rows.length ? (
          <DataTable columns={columns} rows={rows} rowKey={(c) => c.id} />
        ) : (
          <EmptyState icon={Megaphone} title="No campaigns yet" description="Put your latest release in front of every listener on the platform." />
        )}
      </Card>

      <CampaignModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmitted={(c) => campaigns.setData((d) => [c, ...(d ?? [])])}
      />
    </>
  );
}

function CampaignModal({ open, onClose, onSubmitted }: { open: boolean; onClose: () => void; onSubmitted: (c: PromoCampaign) => void }) {
  const toast = useToast();
  const [image, setImage] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [href, setHref] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [budget, setBudget] = useState(BUDGETS[0].value);
  const [ctaLabel, setCta] = useState("Listen now");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!image || !title.trim() || !href.trim() || !startsAt || !endsAt) return setError("Banner image, title, destination link and dates are required.");
    if (new Date(endsAt) <= new Date(startsAt)) return setError("End date must be after the start date.");
    setError(null);
    setSending(true);
    const fd = new FormData();
    fd.append("image", image);
    Object.entries({ title, subtitle, href, startsAt, endsAt, ctaLabel, budget: String(budget) }).forEach(([k, v]) => fd.append(k, v));
    try {
      const c = await studioService.submitCampaign(fd);
      onSubmitted({ ...c, title, subtitle, href, ctaLabel, budget, startsAt: new Date(startsAt).toISOString(), endsAt: new Date(endsAt).toISOString(), status: "pending", impressions: 0, clicks: 0 });
      toast("Campaign submitted  pending admin approval");
      onClose();
    } catch {
      toast("Couldn't submit campaign", "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Submit a paid campaign" className="max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="label">Banner image</span>
          <ImageDrop file={image} onChange={setImage} aspect="aspect-[16/5]" label="Drop banner image" hint="1600×500 recommended" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Headline" className="sm:col-span-2">
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="Midnight in Two Cities is out now" />
          </Field>
          <Field label="Subtitle" className="sm:col-span-2">
            <input className="field" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={80} placeholder="Nova Reyes' new R&B mixtape" />
          </Field>
          <Field label="Destination link">
            <input className="field" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/releases/r1" />
          </Field>
          <Field label="Button label">
            <input className="field" value={ctaLabel} onChange={(e) => setCta(e.target.value)} maxLength={18} />
          </Field>
          <Field label="Start date">
            <input type="date" className="field" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
          </Field>
          <Field label="End date">
            <input type="date" className="field" value={endsAt} min={startsAt} onChange={(e) => setEndsAt(e.target.value)} />
          </Field>
          <Field label="Package" className="sm:col-span-2">
            <select className="field" value={budget} onChange={(e) => setBudget(Number(e.target.value))}>
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </Field>
        </div>
        {error && <p className="text-sm text-coral-400">{error}</p>}
        <p className="text-xs text-mist">You&apos;ll be charged once an administrator approves the campaign. Rejected campaigns are not billed.</p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={sending}>Submit for review</Button>
        </div>
      </form>
    </Modal>
  );
}
