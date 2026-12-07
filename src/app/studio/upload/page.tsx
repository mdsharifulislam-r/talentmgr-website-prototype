"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileAudio, GripVertical, Music2, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Toggle } from "@/components/ui/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageDrop } from "@/components/studio/image-drop";
import { useIsMajor } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { studioService } from "@/services";
import { cn, formatDate } from "@/lib/utils";
import type { MixtapeSubmission } from "@/types";

const GENRES = ["Hip-Hop", "R&B", "Afrobeats", "Neo-Soul", "Indie Pop", "Trap", "Drill", "Alternative", "Electronic", "Soul", "Latin Pop", "Rock"];
const MAX_TRACKS = 20;
const MAX_FILE_MB = 50;

type TrackDraft = MixtapeSubmission["tracks"][number] & { key: number };
type Errors = Partial<Record<"artwork" | "title" | "genre" | "releaseDate" | "tracks" | "rights", string>>;

const today = () => new Date().toISOString().slice(0, 10);

export default function UploadPage() {
  const isMajor = useIsMajor();
  const toast = useToast();
  const eligibility = useAsync(() => studioService.getUploadEligibility(), []);

  const [artwork, setArtwork] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [description, setDescription] = useState("");
  const [releaseDate, setReleaseDate] = useState(today());
  const [tracks, setTracks] = useState<TrackDraft[]>([{ key: 1, title: "", file: null, explicit: false }]);
  const [rights, setRights] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const noun = isMajor ? "release" : "mixtape";
  const blocked = !isMajor && eligibility.data && !eligibility.data.canUpload;

  function updateTrack(key: number, patch: Partial<TrackDraft>) {
    setTracks((ts) => ts.map((t) => (t.key === key ? { ...t, ...patch } : t)));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!artwork) e.artwork = "Artwork is required";
    if (title.trim().length < 2) e.title = "Give your release a title";
    if (!genre) e.genre = "Choose a genre";
    if (!releaseDate) e.releaseDate = "Pick a release date";
    const bad = tracks.find((t) => !t.title.trim() || !t.file);
    if (!tracks.length) e.tracks = "Add at least one track";
    else if (bad) e.tracks = "Every track needs a title and an audio file";
    else if (tracks.some((t) => t.file && t.file.size > MAX_FILE_MB * 1024 * 1024)) e.tracks = `Audio files must be under ${MAX_FILE_MB} MB`;
    if (!rights) e.rights = "You must confirm you hold the necessary rights";
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (blocked) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast("Please fix the highlighted fields", "error");
      return;
    }
    setProgress(0);
    try {
      const release = await studioService.submitMixtape(
        { title, description, genre, releaseDate, artwork, tracks: tracks.map(({ title, file, explicit }) => ({ title, file, explicit })), rightsConfirmed: rights },
        setProgress,
      );
      setDone(release.title);
      toast("Submitted for review");
    } catch {
      toast("Upload failed  please try again", "error");
      setProgress(null);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-mint-400/15">
          <CheckCircle2 className="size-10 text-mint-400" />
        </div>
        <h1 className="mt-6 font-display text-3xl">
          <span className="font-bold">Submitted</span> <span className="font-extralight italic">for review</span>
        </h1>
        <p className="mt-3 text-sm text-mist">
          <span className="text-cream">{done}</span> is in the approval queue. Our team usually reviews submissions within 48 hours  you&apos;ll get a notification when it&apos;s live.
        </p>
        <div className="mt-8 flex justify-center gap-2">
          <ButtonLink href="/studio/releases">View my releases</ButtonLink>
          <ButtonLink href="/studio" variant="outline">Back to overview</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={isMajor ? "Submit" : "Upload"}
        light={`a ${noun}`}
        description={
          isMajor
            ? "Releases are reviewed for licensing, distribution and ownership requirements before going live."
            : "Mixtapes are for discovery and promotion. Each artist can submit one mixtape every two weeks, subject to approval."
        }
      />

      {!isMajor && (
        <div className="mb-6">
          {!eligibility.data ? (
            <Skeleton className="h-16" />
          ) : eligibility.data.canUpload ? (
            <div className="flex items-center gap-3 rounded-3xl border border-mint-400/20 bg-mint-400/[0.06] px-5 py-4 text-sm">
              <CheckCircle2 className="size-5 shrink-0 text-mint-400" />
              <p>
                Your upload slot is open. After this submission, the next one opens {eligibility.data.windowDays} days later.
                {eligibility.data.lastUploadAt && <span className="text-mist"> Last upload: {formatDate(eligibility.data.lastUploadAt)}.</span>}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-3xl border border-gold-400/25 bg-gold-400/[0.06] px-5 py-4 text-sm">
              <AlertTriangle className="size-5 shrink-0 text-gold-400" />
              <p>
                You&apos;ve used this period&apos;s upload. Your next mixtape can be submitted on{" "}
                <span className="font-semibold text-cream">{eligibility.data.nextEligibleAt ? formatDate(eligibility.data.nextEligibleAt) : "soon"}</span>.
              </p>
            </div>
          )}
        </div>
      )}

      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <Card className="p-4">
            <ImageDrop file={artwork} onChange={setArtwork} />
            {errors.artwork && <p className="mt-2 text-xs text-coral-400">{errors.artwork}</p>}
          </Card>
          <Card className="space-y-2 text-xs text-mist">
            <p className="font-medium text-cream">Upload guidelines</p>
            <p>• Audio: MP3, WAV or FLAC, up to {MAX_FILE_MB} MB per track</p>
            <p>• Up to {MAX_TRACKS} tracks per {noun}</p>
            <p>• Square artwork, no third-party logos</p>
            <p>• Mixtapes don&apos;t generate royalty payments in this version</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Details" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" error={errors.title} className="sm:col-span-2">
                <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Midnight in Two Cities" />
              </Field>
              <Field label="Genre" error={errors.genre}>
                <select className="field" value={genre} onChange={(e) => setGenre(e.target.value)}>
                  <option value="">Select genre</option>
                  {GENRES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>
              <Field label="Release date" error={errors.releaseDate}>
                <input type="date" className="field" min={today()} value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} />
              </Field>
              <Field label="Description" hint={`${description.length}/500`} className="sm:col-span-2">
                <textarea className="field resize-none" rows={4} value={description} onChange={(e) => setDescription(e.target.value.slice(0, 500))} placeholder="Tell listeners what this project is about…" />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Tracklist"
              description={`${tracks.length} of ${MAX_TRACKS} tracks`}
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={tracks.length >= MAX_TRACKS}
                  onClick={() => setTracks((ts) => [...ts, { key: Date.now(), title: "", file: null, explicit: false }])}
                >
                  <Plus className="size-4" /> Add track
                </Button>
              }
            />
            <ol className="space-y-3">
              {tracks.map((t, i) => (
                <li key={t.key} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="flex items-center gap-2 text-mist">
                      <GripVertical className="size-4 opacity-40" />
                      <span className="w-5 text-sm">{i + 1}</span>
                    </div>
                    <input className="field flex-1" placeholder="Track title" value={t.title} onChange={(e) => updateTrack(t.key, { title: e.target.value })} aria-label={`Track ${i + 1} title`} />
                    <label
                      className={cn(
                        "flex min-w-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs transition md:w-56",
                        t.file ? "border-mint-400/30 text-mint-400" : "border-dashed border-white/15 text-mist hover:border-white/30",
                      )}
                    >
                      {t.file ? <FileAudio className="size-4 shrink-0" /> : <Music2 className="size-4 shrink-0" />}
                      <span className="truncate">{t.file ? t.file.name : "Choose audio file"}</span>
                      <input type="file" accept="audio/*" className="hidden" onChange={(e) => updateTrack(t.key, { file: e.target.files?.[0] ?? null, title: t.title || (e.target.files?.[0]?.name.replace(/\.[^.]+$/, "") ?? "") })} />
                    </label>
                    <div className="flex items-center justify-between gap-3">
                      <Toggle checked={t.explicit} onChange={(v) => updateTrack(t.key, { explicit: v })} label="Explicit" />
                      <button
                        type="button"
                        onClick={() => setTracks((ts) => ts.filter((x) => x.key !== t.key))}
                        disabled={tracks.length === 1}
                        className="rounded-full p-2 text-mist transition hover:bg-coral-500/10 hover:text-coral-300 disabled:opacity-30"
                        aria-label={`Remove track ${i + 1}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            {errors.tracks && <p className="mt-3 text-xs text-coral-400">{errors.tracks}</p>}
          </Card>

          <Card className={cn(errors.rights && "border-coral-500/40")}>
            <label className="flex cursor-pointer gap-3">
              <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-1 size-4 shrink-0 accent-coral-500" />
              <span className="text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="size-4 text-violet-300" /> Rights & permissions declaration
                </span>
                <span className="mt-1 block text-mist">
                  I confirm that I own or have obtained all necessary permissions and licenses for every recording, composition, beat and sample in this {noun},
                  including any third-party material. I understand that content may be removed following a valid copyright complaint.
                </span>
              </span>
            </label>
            {errors.rights && <p className="mt-2 text-xs text-coral-400">{errors.rights}</p>}
          </Card>

          {progress !== null && (
            <div>
              <div className="mb-2 flex justify-between text-xs text-mist">
                <span>Uploading files…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div className="h-full rounded-full bg-gradient-to-r from-coral-500 to-violet-400 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <ButtonLink href="/studio" variant="ghost">Cancel</ButtonLink>
            <Button type="submit" size="lg" loading={progress !== null} disabled={!!blocked}>
              {isMajor ? "Submit release" : "Submit mixtape for review"}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
