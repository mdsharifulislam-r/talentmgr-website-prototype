"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Check, FileSignature, Handshake, Send, X } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useArtistId, useIsMajor } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { catalogService, studioService } from "@/services";
import { timeAgo } from "@/lib/utils";
import type { Artist, CollaborationRequest } from "@/types";

type Dir = "incoming" | "outgoing";

export default function CollaborationsPage() {
  const artistId = useArtistId();
  const isMajor = useIsMajor();
  const toast = useToast();
  const [dir, setDir] = useState<Dir>("incoming");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const collabs = useAsync(() => studioService.getCollaborations(artistId), [artistId]);
  const artists = useAsync(() => catalogService.getArtists(), []);
  const artistOf = (id: string) => artists.data?.find((a) => a.id === id);

  const list = collabs.data ?? [];
  const incoming = list.filter((c) => c.toArtistId === artistId);
  const outgoing = list.filter((c) => c.fromArtistId === artistId || c.fromArtistId === "me");
  const rows = dir === "incoming" ? incoming : outgoing;

  async function respond(c: CollaborationRequest, accept: boolean) {
    setBusy(c.id);
    try {
      const updated = await studioService.respondToCollaboration(c.id, accept);
      collabs.setData((d) => d?.map((x) => (x.id === c.id ? updated : x)));
      toast(accept ? "Collaboration accepted  next, agree the split sheet" : "Request declined", accept ? "success" : "info");
    } catch {
      toast("Couldn't update request", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Collab"
        light="requests"
        description={isMajor ? "Invite emerging artists to feature on your records and manage incoming pitches." : "Connect with major artists for special collaborations  every release needs an approved split sheet."}
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <Send className="size-4" /> Invite artist
          </Button>
        }
      />

      <Tabs
        className="mb-5 w-fit"
        value={dir}
        onChange={setDir}
        tabs={[
          { value: "incoming", label: "Incoming", count: incoming.length },
          { value: "outgoing", label: "Outgoing", count: outgoing.length },
        ]}
      />

      {collabs.loading ? (
        <RowsSkeleton rows={4} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Handshake} title={dir === "incoming" ? "No incoming requests" : "You haven't invited anyone yet"} description="Collaboration requests and their status will appear here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((c) => {
            const otherId = dir === "incoming" ? c.fromArtistId : c.toArtistId;
            const other = artistOf(otherId);
            const pending = dir === "incoming" && c.status === "invited";
            return (
              <Card key={c.id} className="flex flex-col">
                <div className="flex items-start gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-full bg-ink-700">
                    {other && <Image src={other.avatar} alt="" fill sizes="48px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-xs text-mist">
                      {dir === "incoming" ? <ArrowDownLeft className="size-3.5 text-mint-400" /> : <ArrowUpRight className="size-3.5 text-violet-300" />}
                      {dir === "incoming" ? "From" : "To"}{" "}
                      {other ? <Link href={`/artists/${other.id}`} className="text-cream hover:underline">{other.name}</Link> : "Artist"}
                      {other && <span className="capitalize">· {other.tier}</span>}
                    </p>
                    <p className="mt-1 truncate font-display text-lg font-semibold">{c.title}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-3 flex-1 rounded-2xl bg-white/[0.03] p-3 text-sm text-mist">&ldquo;{c.message}&rdquo;</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-mist">{timeAgo(c.createdAt)}</span>
                  <div className="flex gap-2">
                    {pending ? (
                      <>
                        <Button size="sm" variant="danger" onClick={() => respond(c, false)} disabled={busy === c.id}>
                          <X className="size-4" /> Decline
                        </Button>
                        <Button size="sm" onClick={() => respond(c, true)} loading={busy === c.id}>
                          <Check className="size-4" /> Accept
                        </Button>
                      </>
                    ) : c.status === "accepted" && !c.splitSheetId ? (
                      <ButtonLink size="sm" variant="violet" href={`/studio/split-sheets?new=${c.id}`}>
                        <FileSignature className="size-4" /> Create split sheet
                      </ButtonLink>
                    ) : c.splitSheetId ? (
                      <ButtonLink size="sm" variant="outline" href="/studio/split-sheets">
                        <FileSignature className="size-4" /> View split sheet
                      </ButtonLink>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        candidates={(artists.data ?? []).filter((a) => a.id !== artistId && a.tier === (isMajor ? "emerging" : "major"))}
        onSent={(c) => {
          collabs.setData((d) => [c, ...(d ?? [])]);
          setDir("outgoing");
        }}
      />
    </>
  );
}

function InviteModal({ open, onClose, candidates, onSent }: { open: boolean; onClose: () => void; candidates: Artist[]; onSent: (c: CollaborationRequest) => void }) {
  const toast = useToast();
  const [toArtistId, setTo] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const valid = toArtistId && title.trim() && message.trim().length >= 10;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setSending(true);
    try {
      const c = await studioService.inviteCollaborator({ toArtistId, title: title.trim(), message: message.trim() });
      onSent(c);
      toast("Invitation sent");
      setTo("");
      setTitle("");
      setMessage("");
      onClose();
    } catch {
      toast("Couldn't send invitation", "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite an artist">
      <form onSubmit={send} className="space-y-4">
        <div>
          <span className="label">Artist</span>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1">
            {candidates.map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => setTo(a.id)}
                className={`flex items-center gap-2 rounded-2xl border p-2 text-left transition ${toArtistId === a.id ? "border-coral-400 bg-coral-500/10" : "border-white/10 hover:border-white/25"}`}
              >
                <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
                  <Image src={a.avatar} alt="" fill sizes="32px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm">{a.name}</span>
                  <span className="block truncate text-[11px] text-mist">{a.genres[0]}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <Field label="Working title">
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled collab" />
        </Field>
        <Field label="Message" hint="At least 10 characters  pitch the idea">
          <textarea className="field resize-none" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="I'd love to get you on this record…" />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={sending} disabled={!valid}>
            <Send className="size-4" /> Send invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
