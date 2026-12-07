"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Inbox, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useArtistName } from "@/hooks/use-artist-name";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { compact, formatDate } from "@/lib/utils";
import type { Release } from "@/types";


export default function AdminMusicPage() {
  return (
    <AdminOnly>
      <MusicInner />
    </AdminOnly>
  );
}

function MusicInner() {
  const [tab, setTab] = useState<"queue" | "all">("queue");
  const queue = useAsync(() => adminService.getSubmissions(), []);
  return (
    <>
      <PageHeader title="Music &" light="mixtapes" description="Review submissions, manage the catalog and the bi-weekly upload policy." />
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <div>
          <Tabs
            className="mb-5 w-fit"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "queue", label: "Review queue", count: queue.data?.length },
              { value: "all", label: "All releases" },
            ]}
          />
          {tab === "queue" ? <ReviewQueue {...queue} /> : <AllReleases />}
        </div>
        <UploadPolicyCard />
      </div>
    </>
  );
}

function ReviewQueue({ data, loading, setData }: ReturnType<typeof useAsync<Release[]>>) {
  const toast = useToast();
  const artistName = useArtistName();
  const [rejecting, setRejecting] = useState<Release | null>(null);
  const [note, setNote] = useState("");

  async function decide(r: Release, decision: "approved" | "rejected", n?: string) {
    try {
      await adminService.reviewSubmission(r.id, decision, n);
      setData((d) => d?.filter((x) => x.id !== r.id));
      toast(`“${r.title}” ${decision}`);
    } catch {
      toast("Couldn't save decision", "error");
    }
  }

  if (loading) return <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-44" />)}</div>;
  if (!data?.length) return <EmptyState icon={Inbox} title="Queue is clear" description="New mixtape and release submissions will appear here." />;

  return (
    <div className="space-y-4">
      {data.map((r) => (
        <Card key={r.id} className="flex flex-col gap-5 sm:flex-row">
          <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl sm:w-36">
            <Image src={r.artwork} alt={r.title} fill sizes="144px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={r.type === "collab" ? "gold" : "violet"}>{r.type}</Badge>
              <Badge>{r.genre}</Badge>
              <StatusBadge status={r.status} />
            </div>
            <p className="mt-2 font-display text-xl font-semibold">{r.title}</p>
            <p className="text-sm text-mist">
              {artistName(r.artistId)}
              {r.featuredArtistIds?.length ? ` ft. ${r.featuredArtistIds.map(artistName).join(", ")}` : ""}
            </p>
            <p className="mt-2 text-sm text-cream/80">{r.description}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-mist">
              <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" /> Release {formatDate(r.releasedAt)}</span>
              <span className="flex items-center gap-1.5 text-mint-400"><ShieldCheck className="size-3.5" /> Rights declaration confirmed</span>
              {r.splitSheetId && <span className="text-gold-400">Split sheet required  check Collaborations</span>}
            </div>
          </div>
          <div className="flex shrink-0 gap-2 sm:flex-col">
            <Button size="sm" onClick={() => decide(r, "approved")}><CheckCircle2 className="size-4" /> Approve</Button>
            <Button size="sm" variant="danger" onClick={() => setRejecting(r)}><XCircle className="size-4" /> Reject</Button>
          </div>
        </Card>
      ))}

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject submission">
        <div className="space-y-4">
          <p className="text-sm text-mist">The artist will see this note and can fix and resubmit “{rejecting?.title}”.</p>
          <Field label="Reason">
            <textarea rows={3} className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Track 3 contains an uncleared sample" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button
              variant="danger"
              disabled={!note.trim()}
              onClick={() => {
                if (rejecting) decide(rejecting, "rejected", note);
                setRejecting(null);
                setNote("");
              }}
            >
              Reject
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function AllReleases() {
  const toast = useToast();
  const artistName = useArtistName();
  const { data, loading, setData } = useAsync(() => adminService.getAllReleases(), []);
  const [q, setQ] = useState("");
  const rows = useMemo(() => (data ?? []).filter((r) => r.title.toLowerCase().includes(q.toLowerCase())), [data, q]);

  async function remove(r: Release) {
    if (!confirm(`Remove “${r.title}” from the platform?`)) return;
    await adminService.removeRelease(r.id);
    setData((d) => d?.map((x) => (x.id === r.id ? { ...x, status: "removed" } : x)));
    toast(`“${r.title}” removed`);
  }

  if (loading) return <RowsSkeleton rows={6} />;
  return (
    <>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title" className="field mb-4 md:w-72" />
      <DataTable
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          {
            key: "title",
            header: "Release",
            cell: (r) => (
              <div className="flex items-center gap-3">
                <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
                  <Image src={r.artwork} alt="" fill sizes="40px" className="object-cover" />
                </span>
                <span>
                  <span className="block font-medium">{r.title}</span>
                  <span className="block text-xs text-mist">{artistName(r.artistId)}</span>
                </span>
              </div>
            ),
          },
          { key: "section", header: "Section", cell: (r) => <Badge tone={r.section === "emerging" ? "violet" : "gold"}>{r.section}</Badge> },
          { key: "type", header: "Type", cell: (r) => <span className="capitalize text-mist">{r.type}</span> },
          { key: "plays", header: "Plays", cell: (r) => compact(r.plays) },
          { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
          {
            key: "actions",
            header: "",
            className: "text-right",
            cell: (r) =>
              r.status !== "removed" && (
                <Button size="sm" variant="danger" onClick={() => remove(r)}>
                  <Trash2 className="size-3.5" /> Remove
                </Button>
              ),
          },
        ]}
      />
    </>
  );
}

function UploadPolicyCard() {
  const toast = useToast();
  const { data, loading } = useAsync(() => adminService.getUploadPolicy(), []);
  // Local edits override the loaded policy; until edited, show the server values.
  const [edited, setForm] = useState<{ windowDays: number; maxTracks: number; maxFileMb: number } | null>(null);
  const form = edited ?? data ?? { windowDays: 14, maxTracks: 20, maxFileMb: 50 };
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await adminService.updateUploadPolicy(form);
      toast("Upload policy updated");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="h-fit">
      <CardHeader title="Upload policy" description="Applies to emerging-artist mixtapes" />
      {loading ? (
        <Skeleton className="h-48" />
      ) : (
        <div className="space-y-4">
          <Field label="Days between mixtapes" hint={form.windowDays === 14 ? "Bi-weekly (default)" : `One mixtape every ${form.windowDays} days`}>
            <input type="number" min={1} className="field" value={form.windowDays} onChange={(e) => setForm({ ...form, windowDays: Number(e.target.value) })} />
          </Field>
          <Field label="Max tracks per mixtape">
            <input type="number" min={1} className="field" value={form.maxTracks} onChange={(e) => setForm({ ...form, maxTracks: Number(e.target.value) })} />
          </Field>
          <Field label="Max audio file size (MB)">
            <input type="number" min={1} className="field" value={form.maxFileMb} onChange={(e) => setForm({ ...form, maxFileMb: Number(e.target.value) })} />
          </Field>
          <Button className="w-full" loading={saving} onClick={save}>Save policy</Button>
        </div>
      )}
    </Card>
  );
}
