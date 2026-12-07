"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DollarSign, Heart, Megaphone, PlayCircle, Upload, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AreaChart } from "@/components/ui/charts";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton, RowsSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useAsync } from "@/hooks/use-async";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { catalogService, studioService } from "@/services";
import { useArtistId } from "@/components/studio/use-artist-id";
import { compact, money, timeAgo } from "@/lib/utils";
import { EligibilityCard } from "@/components/studio/eligibility-card";

type Range = "7d" | "30d" | "90d";

export default function StudioOverviewPage() {
  const { user } = useAuth();
  const artistId = useArtistId();
  const toast = useToast();
  const [range, setRange] = useState<Range>("30d");
  const [announcement, setAnnouncement] = useState("");
  const [posting, setPosting] = useState(false);

  const analytics = useAsync(() => studioService.getAnalytics(range), [range]);
  const eligibility = useAsync(() => studioService.getUploadEligibility(), []);
  const collabs = useAsync(() => studioService.getCollaborations(artistId), [artistId]);
  const artists = useAsync(() => catalogService.getArtists(), []);

  const nameOf = (id: string) => artists.data?.find((a) => a.id === id)?.name ?? "Artist";
  const a = analytics.data;

  const series = useMemo(() => {
    if (!a) return [];
    const n = range === "7d" ? 4 : range === "30d" ? a.playsSeries.length : a.playsSeries.length;
    const s = a.playsSeries.slice(-n);
    return range === "90d" ? s.map((p) => ({ ...p, value: p.value * 3 })) : s;
  }, [a, range]);

  async function post() {
    if (!announcement.trim()) return;
    setPosting(true);
    try {
      await studioService.postAnnouncement(announcement.trim());
      setAnnouncement("");
      toast("Announcement shared with your followers");
    } catch {
      toast("Couldn't post announcement", "error");
    } finally {
      setPosting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={`Hey ${user?.name.split(" ")[0] ?? "there"},`}
        light="welcome back"
        description="Here's how your music is moving across the platform."
        actions={
          <ButtonLink href="/studio/upload">
            <Upload className="size-4" /> {user?.role === "major_artist" ? "Submit release" : "Upload mixtape"}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {a ? (
          <>
            <StatCard label="Total plays" value={compact(a.totalPlays)} change={a.playsChange} icon={PlayCircle} accent="coral" hint="vs last period" />
            <StatCard label="Followers" value={compact(a.followers)} change={a.followersChange} icon={Users} accent="violet" hint="vs last period" />
            <StatCard label="Likes & saves" value={compact(a.likes + a.saves)} icon={Heart} accent="mint" hint={`${compact(a.saves)} saves`} />
            <StatCard label="Eligible earnings" value={money(a.eligibleEarnings, 0)} icon={DollarSign} accent="gold" hint="collabs only" />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Plays"
            description="Daily streams across all your releases"
            action={
              <Tabs
                value={range}
                onChange={setRange}
                tabs={[
                  { value: "7d", label: "7d" },
                  { value: "30d", label: "30d" },
                  { value: "90d", label: "90d" },
                ]}
              />
            }
          />
          {analytics.loading && !a ? <Skeleton className="h-56" /> : <AreaChart data={series} />}
        </Card>

        <Card>
          <CardHeader title="Upload window" description="One mixtape every two weeks" />
          {eligibility.data ? (
            <EligibilityCard canUpload={eligibility.data.canUpload} next={eligibility.data.nextEligibleAt} last={eligibility.data.lastUploadAt} windowDays={eligibility.data.windowDays} />
          ) : (
            <Skeleton className="h-40" />
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Top tracks" description="Most played this period" />
          {a ? (
            <ol className="space-y-1">
              {a.topTracks.slice(0, 6).map((t, i) => {
                const max = a.topTracks[0]?.plays || 1;
                return (
                  <li key={t.trackId} className="rounded-2xl px-2 py-2.5 hover:bg-white/[0.03]">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="w-5 text-mist">{i + 1}</span>
                      <span className="flex-1 truncate font-medium">{t.title}</span>
                      <span className="text-xs text-mist">{compact(t.plays)} plays</span>
                    </div>
                    <div className="mt-2 ml-8 h-1 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-gradient-to-r from-coral-500 to-violet-400" style={{ width: `${(t.plays / max) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <RowsSkeleton />
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Collaboration requests" action={<Link href="/studio/collaborations" className="text-xs text-coral-300 hover:underline">View all</Link>} />
            {collabs.loading ? (
              <RowsSkeleton rows={3} />
            ) : collabs.data?.length ? (
              <ul className="space-y-2">
                {collabs.data.slice(0, 4).map((c) => {
                  const incoming = c.toArtistId === artistId;
                  return (
                    <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{c.title}</p>
                        <p className="truncate text-xs text-mist">
                          {incoming ? `From ${nameOf(c.fromArtistId)}` : `To ${nameOf(c.toArtistId)}`} · {timeAgo(c.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={c.status} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState icon={Users} title="No requests yet" />
            )}
          </Card>

          <Card>
            <CardHeader title="Share an announcement" description="Tease an upcoming release with your followers" />
            <textarea
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value.slice(0, 280))}
              rows={3}
              placeholder="New tape drops Friday at midnight…"
              className="field resize-none"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-mist">{announcement.length}/280</span>
              <Button size="sm" onClick={post} loading={posting} disabled={!announcement.trim()}>
                <Megaphone className="size-4" /> Post
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
