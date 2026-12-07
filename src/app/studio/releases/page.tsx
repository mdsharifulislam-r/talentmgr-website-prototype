"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Disc3, Upload } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/ui/table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useArtistId, useIsMajor } from "@/components/studio/use-artist-id";
import { useAsync } from "@/hooks/use-async";
import { studioService } from "@/services";
import { compact, formatDate, labelize } from "@/lib/utils";
import type { Release, ReviewStatus } from "@/types";

type Filter = "all" | Extract<ReviewStatus, "pending" | "approved" | "rejected">;

export default function ReleasesPage() {
  const artistId = useArtistId();
  const isMajor = useIsMajor();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, loading } = useAsync(() => studioService.getMyReleases(artistId), [artistId]);

  const list = data ?? [];
  const rows = filter === "all" ? list : list.filter((r) => r.status === filter);
  const count = (s: Filter) => (s === "all" ? list.length : list.filter((r) => r.status === s).length);

  const columns: Column<Release>[] = [
    {
      key: "release",
      header: "Release",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-xl">
            <Image src={r.artwork} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div className="min-w-0">
            {r.status === "approved" ? (
              <Link href={`/releases/${r.id}`} className="block truncate font-medium hover:text-coral-300">{r.title}</Link>
            ) : (
              <p className="truncate font-medium">{r.title}</p>
            )}
            <p className="text-xs text-mist">
              {r.genre} · {r.trackIds.length} track{r.trackIds.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      ),
    },
    { key: "type", header: "Type", cell: (r) => <Badge tone={r.type === "collab" ? "violet" : "neutral"}>{labelize(r.type)}</Badge> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "date", header: "Release date", cell: (r) => <span className="text-mist">{formatDate(r.releasedAt)}</span> },
    { key: "plays", header: "Plays", className: "text-right", cell: (r) => <span className="tabular-nums">{r.status === "approved" ? compact(r.plays) : ""}</span> },
    { key: "likes", header: "Likes", className: "text-right", cell: (r) => <span className="tabular-nums text-mist">{r.status === "approved" ? compact(r.likes) : ""}</span> },
  ];

  return (
    <>
      <PageHeader
        title="Your"
        light="releases"
        description="Track every submission from review to release."
        actions={
          <ButtonLink href="/studio/upload">
            <Upload className="size-4" /> {isMajor ? "Submit release" : "Upload mixtape"}
          </ButtonLink>
        }
      />
      <Tabs
        className="mb-5 w-fit"
        value={filter}
        onChange={setFilter}
        tabs={(["all", "pending", "approved", "rejected"] as Filter[]).map((v) => ({ value: v, label: labelize(v), count: count(v) }))}
      />
      {loading ? (
        <RowsSkeleton />
      ) : rows.length ? (
        <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />
      ) : (
        <EmptyState icon={Disc3} title="No releases here" description="Releases you submit will show up with their review status." action={<ButtonLink href="/studio/upload" size="sm">Upload now</ButtonLink>} />
      )}
    </>
  );
}
