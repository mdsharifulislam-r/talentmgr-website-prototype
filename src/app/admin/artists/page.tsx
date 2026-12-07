"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpCircle } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { compact } from "@/lib/utils";
import type { Artist } from "@/types";

type Tab = "emerging" | "major" | "pending";

export default function AdminArtistsPage() {
  return (
    <AdminOnly>
      <ArtistsInner />
    </AdminOnly>
  );
}

function ArtistsInner() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getArtists(), []);
  const [tab, setTab] = useState<Tab>("emerging");
  const [review, setReview] = useState<{ artist: Artist; decision: "verified" | "rejected" } | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const all = useMemo(() => data ?? [], [data]);
  const rows = useMemo(() => {
    if (tab === "pending") return all.filter((a) => a.verification === "pending" || a.verification === "unverified");
    return all.filter((a) => a.tier === tab);
  }, [all, tab]);

  const patch = (id: string, p: Partial<Artist>) => setData((d) => d?.map((a) => (a.id === id ? { ...a, ...p } : a)));

  async function submitReview() {
    if (!review) return;
    setSaving(true);
    try {
      await adminService.setVerification(review.artist.id, review.decision, note);
      patch(review.artist.id, { verification: review.decision });
      toast(`${review.artist.name} ${review.decision === "verified" ? "verified" : "verification rejected"}`);
      setReview(null);
      setNote("");
    } catch {
      toast("Couldn't update verification", "error");
    } finally {
      setSaving(false);
    }
  }

  async function promote(a: Artist) {
    patch(a.id, { tier: "major" });
    try {
      await adminService.setArtistTier(a.id, "major");
      toast(`${a.name} moved to Major Artists`);
    } catch {
      patch(a.id, { tier: a.tier });
      toast("Couldn't change tier", "error");
    }
  }

  return (
    <>
      <PageHeader title="Artists &" light="verification" description="Manage emerging and major artist accounts and review verification requests." />
      <Tabs
        className="mb-5 w-fit"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "emerging", label: "Emerging", count: all.filter((a) => a.tier === "emerging").length },
          { value: "major", label: "Major", count: all.filter((a) => a.tier === "major").length },
          { value: "pending", label: "Pending verification", count: all.filter((a) => a.verification === "pending" || a.verification === "unverified").length },
        ]}
      />
      {loading ? (
        <RowsSkeleton rows={6} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(a) => a.id}
          empty="No artists in this view."
          columns={[
            {
              key: "artist",
              header: "Artist",
              cell: (a) => (
                <Link href={`/artists/${a.id}`} className="flex items-center gap-3 hover:underline">
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
                    <Image src={a.avatar} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block font-medium">{a.name}</span>
                    <span className="block text-xs text-mist">{a.handle} · {a.location}</span>
                  </span>
                </Link>
              ),
            },
            { key: "tier", header: "Tier", cell: (a) => <Badge tone={a.tier === "major" ? "gold" : "violet"}>{a.tier}</Badge> },
            { key: "genres", header: "Genres", cell: (a) => <span className="text-mist">{a.genres.join(", ")}</span> },
            { key: "followers", header: "Followers", cell: (a) => compact(a.followers) },
            { key: "verification", header: "Verification", cell: (a) => <StatusBadge status={a.verification} /> },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (a) => (
                <div className="flex justify-end gap-2">
                  {a.verification !== "verified" && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => setReview({ artist: a, decision: "verified" })}>Verify</Button>
                      <Button size="sm" variant="danger" onClick={() => setReview({ artist: a, decision: "rejected" })}>Reject</Button>
                    </>
                  )}
                  {a.tier === "emerging" && a.verification === "verified" && (
                    <Button size="sm" variant="ghost" onClick={() => promote(a)}>
                      <ArrowUpCircle className="size-4" /> Promote to major
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={!!review} onClose={() => setReview(null)} title={review?.decision === "verified" ? "Verify artist" : "Reject verification"}>
        {review && (
          <div className="space-y-4">
            <p className="text-sm text-mist">
              {review.decision === "verified"
                ? `Confirm that ${review.artist.name}'s identity and ownership documents check out. They'll get a verified badge.`
                : `Tell ${review.artist.name} why their verification was rejected so they can resubmit.`}
            </p>
            <Field label="Note to artist" hint={review.decision === "verified" ? "Optional" : "Required"}>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="field" placeholder="e.g. ID document was unreadable" />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setReview(null)}>Cancel</Button>
              <Button
                variant={review.decision === "verified" ? "primary" : "danger"}
                loading={saving}
                disabled={review.decision === "rejected" && !note.trim()}
                onClick={submitReview}
              >
                {review.decision === "verified" ? "Verify artist" : "Reject"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
