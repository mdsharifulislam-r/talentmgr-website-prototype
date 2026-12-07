"use client";

import { useState } from "react";
import { CheckCircle2, Circle, History, XCircle } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useArtistName } from "@/hooks/use-artist-name";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareBar } from "@/components/ui/charts";
import { RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { cn, formatDate } from "@/lib/utils";
import type { SplitSheet } from "@/types";


export default function AdminCollaborationsPage() {
  return (
    <AdminOnly>
      <CollabsInner />
    </AdminOnly>
  );
}

function CollabsInner() {
  const [tab, setTab] = useState<"sheets" | "collabs">("sheets");
  return (
    <>
      <PageHeader title="Collaborations &" light="split sheets" description="Every special collaboration needs an approved split sheet totalling 100% before release." />
      <Tabs
        className="mb-5 w-fit"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "sheets", label: "Split sheets" },
          { value: "collabs", label: "Collaboration requests" },
        ]}
      />
      {tab === "sheets" ? <SplitSheets /> : <Collabs />}
    </>
  );
}

function Collabs() {
  const { data, loading } = useAsync(() => adminService.getCollaborations(), []);
  const artistName = useArtistName();
  if (loading) return <RowsSkeleton />;
  return (
    <DataTable
      rows={data ?? []}
      rowKey={(c) => c.id}
      columns={[
        { key: "title", header: "Title", cell: (c) => <span className="font-medium">{c.title}</span> },
        { key: "from", header: "From", cell: (c) => artistName(c.fromArtistId) },
        { key: "to", header: "To", cell: (c) => artistName(c.toArtistId) },
        { key: "status", header: "Status", cell: (c) => <StatusBadge status={c.status} /> },
        { key: "sheet", header: "Split sheet", cell: (c) => (c.splitSheetId ? <span className="text-mint-400">Attached</span> : <span className="text-mist">None yet</span>) },
        { key: "date", header: "Created", cell: (c) => <span className="text-mist">{formatDate(c.createdAt)}</span> },
      ]}
    />
  );
}

function SplitSheets() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getSplitSheets(), []);
  const [openHistory, setOpenHistory] = useState<string | null>(null);

  async function review(s: SplitSheet, decision: "approved" | "rejected") {
    try {
      await adminService.reviewSplitSheet(s.id, decision);
      setData((d) =>
        d?.map((x) =>
          x.id === s.id
            ? { ...x, status: decision, approvedAt: decision === "approved" ? new Date().toISOString() : undefined, history: [...x.history, { at: new Date().toISOString(), by: "Admin", action: decision === "approved" ? "Approved for release" : "Rejected" }] }
            : x,
        ),
      );
      toast(`Split sheet for “${s.trackTitle}” ${decision}`);
    } catch {
      toast("Couldn't save decision", "error");
    }
  }

  if (loading) return <div className="grid gap-5 lg:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-72" />)}</div>;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {data?.map((s) => {
        const total = s.contributors.reduce((sum, c) => sum + c.percentage, 0);
        const allApproved = s.contributors.every((c) => c.approved);
        const decided = s.status === "approved" || s.status === "rejected";
        const blocker = total !== 100 ? `Shares total ${total}%  must equal exactly 100%.` : !allApproved ? `${s.contributors.filter((c) => !c.approved).length} contributor(s) haven't approved yet.` : null;
        return (
          <Card key={s.id}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold">{s.trackTitle}</p>
                <p className="text-xs text-mist">Submitted {formatDate(s.submittedAt)}{s.approvedAt && ` · Approved ${formatDate(s.approvedAt)}`}</p>
              </div>
              <StatusBadge status={s.status} />
            </div>

            <ShareBar items={s.contributors.map((c) => ({ label: c.name, value: c.percentage }))} />

            <ul className="mt-4 divide-y divide-white/5 text-sm">
              {s.contributors.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2">
                  {c.approved ? <CheckCircle2 className="size-4 text-mint-400" /> : <Circle className="size-4 text-mist" />}
                  <span className="flex-1">
                    {c.name} <span className="text-xs text-mist">· {c.role}</span>
                  </span>
                  <span className="font-medium tabular-nums">{c.percentage}%</span>
                </li>
              ))}
              <li className="flex items-center justify-between py-2 text-xs">
                <span className="text-mist">Total</span>
                <span className={cn("font-semibold", total === 100 ? "text-mint-400" : "text-coral-400")}>{total}%</span>
              </li>
            </ul>

            {openHistory === s.id && (
              <ol className="mt-3 space-y-1.5 rounded-2xl bg-white/[0.03] p-3 text-xs">
                {s.history.map((h, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span><span className="text-cream">{h.by}</span> <span className="text-mist">{h.action}</span></span>
                    <span className="text-mist">{formatDate(h.at)}</span>
                  </li>
                ))}
              </ol>
            )}

            {!decided && blocker && <p className="mt-3 rounded-xl bg-gold-400/10 px-3 py-2 text-xs text-gold-400">{blocker}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => setOpenHistory(openHistory === s.id ? null : s.id)}>
                <History className="size-4" /> History
              </Button>
              {!decided && (
                <>
                  <Button size="sm" className="ml-auto" disabled={!!blocker} title={blocker ?? undefined} onClick={() => review(s, "approved")}>
                    <CheckCircle2 className="size-4" /> Approve for release
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => review(s, "rejected")}>
                    <XCircle className="size-4" /> Reject
                  </Button>
                </>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
