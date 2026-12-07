"use client";

import { useState } from "react";
import { BadgeCheck, Clock, FileUp, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageDrop } from "@/components/studio/image-drop";
import { useArtistId } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { catalogService, studioService } from "@/services";
import type { Artist, VerificationStatus } from "@/types";

const GENRES = ["Hip-Hop", "R&B", "Afrobeats", "Neo-Soul", "Indie Pop", "Trap", "Drill", "Alternative", "Electronic", "Soul", "Jazz", "Pop"];

export default function ProfilePage() {
  const artistId = useArtistId();
  const { data: artist, loading } = useAsync(() => catalogService.getArtist(artistId), [artistId]);

  return (
    <>
      <PageHeader title="Profile" light="& verification" description="How listeners see you across the platform." />
      {loading || !artist ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-[560px]" />
          <Skeleton className="h-80" />
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <ProfileForm artist={artist} />
          <VerificationCard initial={artist.verification} />
        </div>
      )}
    </>
  );
}

function ProfileForm({ artist }: { artist: Artist }) {
  const toast = useToast();
  const [name, setName] = useState(artist.name);
  const [bio, setBio] = useState(artist.bio);
  const [location, setLocation] = useState(artist.location);
  const [genres, setGenres] = useState<string[]>(artist.genres);
  const [socials, setSocials] = useState({ instagram: "", x: "", youtube: "", ...Object.fromEntries(Object.entries(artist.socials ?? {}).map(([k, v]) => [k, v === "#" ? "" : v])) });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleGenre = (g: string) => setGenres((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : gs.length < 3 ? [...gs, g] : gs));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast("Artist name is required", "error");
    setSaving(true);
    try {
      // Avatar / cover files go through a separate upload endpoint (S3 presigned URL) in production.
      await studioService.updateProfile({ name: name.trim(), bio, location, genres, socials });
      toast("Profile saved");
    } catch {
      toast("Couldn't save profile", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <Card className="overflow-hidden p-0">
        <ImageDrop file={cover} onChange={setCover} initialUrl={artist.cover} aspect="aspect-[16/5]" className="rounded-none border-0" label="Drop cover image" hint="1600×500 recommended" />
        <div className="px-5 pb-5">
          <div className="-mt-12 flex items-end gap-4">
            <ImageDrop file={avatar} onChange={setAvatar} initialUrl={artist.avatar} className="w-28 rounded-full border-4 border-ink-850 bg-ink-800" label="Avatar" hint="" />
            <div className="pb-2">
              <p className="flex items-center gap-1.5 font-display text-xl font-semibold">
                {name || "Artist name"}
                {artist.verification === "verified" && <BadgeCheck className="size-5 text-violet-400" />}
              </p>
              <p className="text-xs text-mist capitalize">{artist.handle} · {artist.tier} artist</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Artist name">
              <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Location">
              <input className="field" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State" />
            </Field>
            <Field label="Bio" hint={`${bio.length}/400`} className="sm:col-span-2">
              <textarea className="field resize-none" rows={4} value={bio} onChange={(e) => setBio(e.target.value.slice(0, 400))} />
            </Field>
            <div className="sm:col-span-2">
              <span className="label">Genres (up to 3)</span>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button
                    type="button"
                    key={g}
                    onClick={() => toggleGenre(g)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${genres.includes(g) ? "border-coral-400 bg-coral-500/15 text-coral-300" : "border-white/10 text-mist hover:border-white/25"}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            {(["instagram", "x", "youtube"] as const).map((k) => (
              <Field key={k} label={k === "x" ? "X / Twitter" : k}>
                <input className="field" value={socials[k] ?? ""} onChange={(e) => setSocials((s) => ({ ...s, [k]: e.target.value }))} placeholder={`https://${k === "x" ? "x" : k}.com/…`} />
              </Field>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <Button type="submit" loading={saving}>Save profile</Button>
          </div>
        </div>
      </Card>
    </form>
  );
}

function VerificationCard({ initial }: { initial: VerificationStatus }) {
  const toast = useToast();
  const [status, setStatus] = useState<VerificationStatus>(initial);
  const [legalName, setLegalName] = useState("");
  const [doc, setDoc] = useState<File | null>(null);
  const [links, setLinks] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!legalName.trim() || !doc) return toast("Legal name and an ID document are required", "error");
    setSending(true);
    const fd = new FormData();
    fd.append("legalName", legalName.trim());
    fd.append("document", doc);
    fd.append("links", links);
    try {
      await studioService.requestVerification(fd);
      setStatus("pending");
      toast("Verification submitted");
    } catch {
      toast("Couldn't submit verification", "error");
    } finally {
      setSending(false);
    }
  }

  const info = {
    verified: { icon: ShieldCheck, color: "text-mint-400", text: "Your profile is verified. The badge appears next to your name everywhere." },
    pending: { icon: Clock, color: "text-gold-400", text: "We're reviewing your documents. This usually takes 2–3 business days." },
    rejected: { icon: ShieldAlert, color: "text-coral-400", text: "Your last request was declined. Please resubmit with a clearer document." },
    unverified: { icon: ShieldAlert, color: "text-mist", text: "Verify your identity to get the badge, unlock collaborations and appear in featured placements." },
  }[status];

  const showForm = status === "unverified" || status === "rejected";

  return (
    <Card className="lg:sticky lg:top-8">
      <CardHeader title="Verification" action={<StatusBadge status={status} />} />
      <div className="flex gap-3 rounded-2xl bg-white/[0.03] p-4 text-sm">
        <info.icon className={`size-5 shrink-0 ${info.color}`} />
        <p className="text-mist">{info.text}</p>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <Field label="Legal name">
            <input className="field" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
          </Field>
          <Field label="Government ID" hint="PDF, JPG or PNG. Stored encrypted, only visible to admins.">
            <span className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-3 text-sm text-mist hover:border-white/30">
              <FileUp className="size-4 shrink-0" />
              <span className="flex-1 truncate">{doc ? doc.name : "Upload document"}</span>
              {doc && (
                <button type="button" onClick={(e) => { e.preventDefault(); setDoc(null); }} aria-label="Remove document">
                  <X className="size-4" />
                </button>
              )}
              <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => setDoc(e.target.files?.[0] ?? null)} />
            </span>
          </Field>
          <Field label="Links that prove it's you" hint="Socials, press, distributor profile  one per line">
            <textarea className="field resize-none" rows={3} value={links} onChange={(e) => setLinks(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" loading={sending}>
            <ShieldCheck className="size-4" /> Submit for verification
          </Button>
        </form>
      )}
    </Card>
  );
}
