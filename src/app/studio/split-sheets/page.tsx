"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Circle, FilePlus2, FileSignature, Info, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { ShareBar } from "@/components/ui/charts";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useArtistId } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { studioService } from "@/services";
import { cn, formatDate } from "@/lib/utils";
import type { CollaborationRequest, SplitRole, SplitSheet } from "@/types";

const ROLES: SplitRole[] = ["Primary Artist", "Featured Artist", "Producer", "Songwriter", "Composer", "Engineer"];

export default function SplitSheetsPage() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <SplitSheets />
    </Suspense>
  );
}

function SplitSheets() {
  const artistId = useArtistId();
  const toast = useToast();
  const search = useSearchParams();
  const preselect = search.get("new");

  const sheets = useAsync(() => studioService.getSplitSheets(artistId), [artistId]);
  const collabs = useAsync(() => studioService.getCollaborations(artistId), [artistId]);
  const [builderOpen, setBuilderOpen] = useState(!!preselect);
  const [approving, setApproving] = useState<string | null>(null);

  async function approve(sheet: SplitSheet) {
    setApproving(sheet.id);
    try {
      await studioService.approveMySplit(sheet.id);
      sheets.setData((list) =>
        list?.map((s) =>
          s.id !== sheet.id
            ? s
            : {
                ...s,
                contributors: s.contributors.map((c) => (c.artistId === artistId ? { ...c, approved: true, approvedAt: new Date().toISOString() } : c)),
                history: [...s.history, { at: new Date().toISOString(), by: "You", action: "Approved your share" }],
              },
        ),
      );
      toast("Your share is approved");
    } catch {
      toast("Couldn't approve", "error");
    } finally {
      setApproving(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Split"
        light="sheets"
        description="Documented ownership and revenue shares for every special collaboration. All contributors must approve and shares must total 100% before release."
        actions={
          <Button onClick={() => setBuilderOpen(true)}>
            <FilePlus2 className="size-4" /> New split sheet
          </Button>
        }
      />

      <div className="mb-6 flex gap-3 rounded-3xl border border-violet-500/20 bg-violet-500/[0.06] px-5 py-4 text-sm text-mist">
        <Info className="mt-0.5 size-4 shrink-0 text-violet-300" />
        <p>A split sheet records agreed revenue shares. It does not replace master recording permissions, publishing agreements or sample clearances, which must be obtained separately.</p>
      </div>

      {sheets.loading ? (
        <RowsSkeleton rows={3} />
      ) : !sheets.data?.length ? (
        <EmptyState icon={FileSignature} title="No split sheets yet" description="Create one once a collaboration is accepted." />
      ) : (
        <div className="space-y-5">
          {sheets.data.map((s) => {
            const total = s.contributors.reduce((t, c) => t + c.percentage, 0);
            const mine = s.contributors.find((c) => c.artistId === artistId);
            const approvedCount = s.contributors.filter((c) => c.approved).length;
            return (
              <Card key={s.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-mist">Submitted {formatDate(s.submittedAt)}{s.approvedAt && ` · Approved ${formatDate(s.approvedAt)}`}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold">{s.trackTitle}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("text-xs", total === 100 ? "text-mint-400" : "text-gold-400")}>{total}% allocated</span>
                    <StatusBadge status={s.status} />
                  </div>
                </div>

                <div className="mt-5">
                  <ShareBar items={s.contributors.map((c) => ({ label: c.name, value: c.percentage }))} />
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
                  <div>
                    <p className="label">Contributors · {approvedCount}/{s.contributors.length} approved</p>
                    <ul className="divide-y divide-white/5 rounded-2xl border border-white/8">
                      {s.contributors.map((c) => (
                        <li key={c.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                          {c.approved ? <CheckCircle2 className="size-4 shrink-0 text-mint-400" /> : <Circle className="size-4 shrink-0 text-mist" />}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {c.name} {c.artistId === artistId && <span className="text-xs text-coral-300">(you)</span>}
                            </p>
                            <p className="truncate text-xs text-mist">{c.role} · {c.email}</p>
                          </div>
                          <span className="font-display text-lg font-semibold tabular-nums">{c.percentage}%</span>
                        </li>
                      ))}
                    </ul>
                    {mine && !mine.approved && s.status !== "draft" && (
                      <Button className="mt-4" size="sm" onClick={() => approve(s)} loading={approving === s.id}>
                        <CheckCircle2 className="size-4" /> Approve my {mine.percentage}% share
                      </Button>
                    )}
                  </div>
                  <div>
                    <p className="label">History</p>
                    <ol className="relative space-y-4 border-l border-white/10 pl-4">
                      {s.history.map((h, i) => (
                        <li key={i} className="relative">
                          <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-coral-400 ring-4 ring-ink-850" />
                          <p className="text-sm">{h.action}</p>
                          <p className="text-xs text-mist">{h.by} · {formatDate(h.at)}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SplitSheetBuilder
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        collaborations={(collabs.data ?? []).filter((c) => c.status !== "declined")}
        preselect={preselect}
        onSaved={(s) => sheets.setData((list) => [s, ...(list ?? [])])}
      />
    </>
  );
}

interface Row {
  key: number;
  name: string;
  email: string;
  role: SplitRole;
  percentage: string;
}

function SplitSheetBuilder({ open, onClose, collaborations, preselect, onSaved }: { open: boolean; onClose: () => void; collaborations: CollaborationRequest[]; preselect: string | null; onSaved: (s: SplitSheet) => void }) {
  const toast = useToast();
  const [chosenCollab, setCollab] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [rows, setRows] = useState<Row[]>([
    { key: 1, name: "", email: "", role: "Primary Artist", percentage: "" },
    { key: 2, name: "", email: "", role: "Featured Artist", percentage: "" },
  ]);
  const [saving, setSaving] = useState<"draft" | "submit" | null>(null);

  // Deep link from /studio/collaborations (?new=<collaborationId>) preselects the collaboration.
  const collaborationId = chosenCollab || (preselect && collaborations.some((c) => c.id === preselect) ? preselect : "");
  const collabTitle = collaborations.find((c) => c.id === collaborationId)?.title;

  const total = useMemo(() => Math.round(rows.reduce((t, r) => t + (Number(r.percentage) || 0), 0) * 100) / 100, [rows]);
  const rowsValid = rows.every((r) => r.name.trim() && /\S+@\S+\.\S+/.test(r.email) && Number(r.percentage) > 0);
  const canSubmit = !!collaborationId && !!trackTitle.trim() && rows.length >= 2 && rowsValid && total === 100;
  const canDraft = !!collaborationId && !!trackTitle.trim();

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  async function save(submit: boolean) {
    setSaving(submit ? "submit" : "draft");
    try {
      const sheet = await studioService.saveSplitSheet({
        collaborationId,
        trackTitle: trackTitle.trim(),
        submit,
        contributors: rows.map((r) => ({ name: r.name.trim(), email: r.email.trim(), role: r.role, percentage: Number(r.percentage) || 0 })),
      });
      onSaved(sheet);
      toast(submit ? "Split sheet sent to contributors for approval" : "Draft saved");
      onClose();
    } catch {
      toast("Couldn't save split sheet", "error");
    } finally {
      setSaving(null);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="New split sheet" className="max-w-2xl">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Collaboration">
            <select className="field" value={collaborationId} onChange={(e) => setCollab(e.target.value)}>
              <option value="">Select collaboration</option>
              {collaborations.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
          <Field label="Track title">
            <input className="field" value={trackTitle} onChange={(e) => setTrackTitle(e.target.value)} placeholder={collabTitle ?? "Two Worlds"} />
          </Field>
        </div>

        <div>
          <span className="label">Contributors</span>
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={r.key} className="grid grid-cols-2 gap-2 rounded-2xl border border-white/8 p-2 sm:grid-cols-[1fr_1fr_9rem_5.5rem_auto]">
                <input className="field" placeholder="Name" value={r.name} onChange={(e) => update(r.key, { name: e.target.value })} aria-label={`Contributor ${i + 1} name`} />
                <input className="field" type="email" placeholder="Email" value={r.email} onChange={(e) => update(r.key, { email: e.target.value })} aria-label={`Contributor ${i + 1} email`} />
                <select className="field" value={r.role} onChange={(e) => update(r.key, { role: e.target.value as SplitRole })} aria-label={`Contributor ${i + 1} role`}>
                  {ROLES.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
                <div className="relative">
                  <input className="field pr-7" type="number" min={0} max={100} step={0.5} placeholder="0" value={r.percentage} onChange={(e) => update(r.key, { percentage: e.target.value })} aria-label={`Contributor ${i + 1} percentage`} />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-mist">%</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  disabled={rows.length <= 2}
                  className="grid place-items-center rounded-xl p-2 text-mist hover:bg-coral-500/10 hover:text-coral-300 disabled:opacity-30"
                  aria-label={`Remove contributor ${i + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
          <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => setRows((rs) => [...rs, { key: Date.now(), name: "", email: "", role: "Producer", percentage: "" }])}>
            <Plus className="size-4" /> Add contributor
          </Button>
        </div>

        <div className={cn("rounded-2xl border p-4", total === 100 ? "border-mint-400/30 bg-mint-400/[0.05]" : "border-gold-400/30 bg-gold-400/[0.05]")}>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              {total === 100 ? <CheckCircle2 className="size-4 text-mint-400" /> : <AlertTriangle className="size-4 text-gold-400" />}
              Total allocated
            </span>
            <span className={cn("font-display text-2xl font-bold tabular-nums", total === 100 ? "text-mint-400" : total > 100 ? "text-coral-400" : "text-gold-400")}>{total}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
            <div className={cn("h-full rounded-full transition-all", total > 100 ? "bg-coral-500" : total === 100 ? "bg-mint-400" : "bg-gold-400")} style={{ width: `${Math.min(100, total)}%` }} />
          </div>
          {total !== 100 && (
            <p className="mt-2 text-xs text-mist">
              {total > 100 ? `Over-allocated by ${Math.round((total - 100) * 100) / 100}%.` : `${Math.round((100 - total) * 100) / 100}% left to allocate.`} Shares must total exactly 100% to submit.
            </p>
          )}
        </div>

        <p className="text-xs text-mist">This sheet doesn&apos;t replace master recording permissions, publishing rights or sample clearances.</p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="outline" onClick={() => save(false)} disabled={!canDraft || !!saving} loading={saving === "draft"}>
            Save draft
          </Button>
          <Button onClick={() => save(true)} disabled={!canSubmit || !!saving} loading={saving === "submit"}>
            Submit for approval
          </Button>
        </div>
      </div>
    </Modal>
  );
}
