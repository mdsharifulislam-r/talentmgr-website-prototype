"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Ban, CheckCircle2, Eye, XCircle } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { formatDate, labelize } from "@/lib/utils";
import type { ContentReport } from "@/types";

type Tab = "all" | ContentReport["kind"];

export default function AdminModerationPage() {
  return (
    <AdminOnly>
      <ModerationInner />
    </AdminOnly>
  );
}

function ModerationInner() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getReports(), []);
  const [tab, setTab] = useState<Tab>("all");
  const [open, setOpen] = useState<ContentReport | null>(null);
  const all = useMemo(() => data ?? [], [data]);
  const rows = tab === "all" ? all : all.filter((r) => r.kind === tab);

  async function act(r: ContentReport, status: ContentReport["status"], action: "remove_content" | "warn" | "none", msg: string) {
    try {
      await adminService.resolveReport(r.id, status, action);
      setData((d) => d?.map((x) => (x.id === r.id ? { ...x, status } : x)));
      toast(msg);
      setOpen(null);
    } catch {
      toast("Couldn't update report", "error");
    }
  }

  return (
    <>
      <PageHeader title="Copyright &" light="reports" description="Copyright complaints and reported content. Removing content takes it offline immediately and notifies the uploader." />
      <Tabs
        className="mb-5 w-fit"
        value={tab}
        onChange={setTab}
        tabs={(["all", "copyright", "inappropriate", "spam", "message"] as Tab[]).map((t) => ({
          value: t,
          label: labelize(t),
          count: t === "all" ? all.filter((r) => r.status === "open").length : all.filter((r) => r.kind === t && r.status === "open").length,
        }))}
      />
      {loading ? (
        <RowsSkeleton rows={5} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => r.id}
          empty="No reports in this category."
          columns={[
            { key: "kind", header: "Type", cell: (r) => <Badge tone={r.kind === "copyright" ? "coral" : "violet"}>{r.kind}</Badge> },
            { key: "target", header: "Content", cell: (r) => <span className="font-medium">{r.targetLabel}</span> },
            { key: "reporter", header: "Reported by", cell: (r) => <span className="text-mist">{r.reporter}</span> },
            { key: "date", header: "Filed", cell: (r) => <span className="text-mist">{formatDate(r.createdAt)}</span> },
            { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
            { key: "view", header: "", className: "text-right", cell: (r) => <Button size="sm" variant="outline" onClick={() => setOpen(r)}><Eye className="size-3.5" /> Review</Button> },
          ]}
        />
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title="Review report">
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone={open.kind === "copyright" ? "coral" : "violet"}>{open.kind}</Badge>
              <Badge>{open.targetType}</Badge>
              <StatusBadge status={open.status} />
            </div>
            <div>
              <p className="label">Content</p>
              <p className="font-medium">{open.targetLabel}</p>
            </div>
            <div>
              <p className="label">Reason given</p>
              <p className="rounded-2xl bg-white/[0.03] p-3 text-sm">{open.reason}</p>
            </div>
            <p className="text-xs text-mist">Reported by {open.reporter} on {formatDate(open.createdAt)}</p>
            {open.kind === "copyright" && (
              <p className="flex gap-2 rounded-xl bg-gold-400/10 p-3 text-xs text-gold-400">
                <AlertTriangle className="size-4 shrink-0" /> Verify the claimant&apos;s ownership before removal. The uploader may file a counter-notice.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="danger" onClick={() => act(open, "resolved", "remove_content", "Content removed")}><Ban className="size-4" /> Remove content</Button>
              <Button variant="outline" onClick={() => act(open, "reviewing", "warn", "Warning sent to uploader")}><AlertTriangle className="size-4" /> Warn uploader</Button>
              <Button variant="ghost" onClick={() => act(open, "dismissed", "none", "Report dismissed")}><XCircle className="size-4" /> Dismiss</Button>
              <Button onClick={() => act(open, "resolved", "none", "Marked resolved")}><CheckCircle2 className="size-4" /> Mark resolved</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
