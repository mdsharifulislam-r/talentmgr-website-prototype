"use client";

import Image from "next/image";
import { useState } from "react";
import { Clock3, Heart, ListMusic, Plus, Users } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { libraryService, catalogService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useLibrary } from "@/contexts/library-context";
import { useToast } from "@/contexts/toast-context";
import { Tabs } from "@/components/ui/tabs";
import { TrackList } from "@/components/music/track-list";
import { ArtistCard } from "@/components/music/artist-card";
import { PlayButton } from "@/components/music/play-button";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/lib/utils";
import type { Playlist, Track } from "@/types";

type Tab = "liked" | "playlists" | "history" | "following";

function PlaylistView({ playlist, onBack }: { playlist: Playlist; onBack: () => void }) {
  const { data: tracks, loading } = useAsync(() => catalogService.getTracks(playlist.trackIds), [playlist.id]);
  return (
    <div>
      <button onClick={onBack} className="mb-6 text-sm text-mist hover:text-cream">← All playlists</button>
      <div className="mb-8 flex items-end gap-6">
        <div className="relative size-40 overflow-hidden rounded-3xl">
          <Image src={playlist.cover} alt="" fill sizes="160px" className="object-cover" />
        </div>
        <div>
          <p className="text-xs tracking-widest text-mist uppercase">Playlist</p>
          <h2 className="font-display text-4xl font-bold">{playlist.name}</h2>
          <p className="mt-1 text-sm text-mist">{playlist.trackIds.length} tracks</p>
          {tracks?.[0] && <PlayButton track={tracks[0]} queue={tracks} className="mt-4" />}
        </div>
      </div>
      {loading ? <RowsSkeleton /> : tracks?.length ? <TrackList tracks={tracks} /> : <EmptyState icon={ListMusic} title="This playlist is empty" description="Add tracks from any release." />}
    </div>
  );
}

function LibraryContent() {
  const [tab, setTab] = useState<Tab>("liked");
  const [openPlaylist, setOpenPlaylist] = useState<Playlist | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const lib = useLibrary();
  const toast = useToast();

  const liked = useAsync(() => libraryService.getLikedTracks(), []);
  const playlists = useAsync(() => libraryService.getPlaylists(), []);
  const historyQ = useAsync(() => libraryService.getHistory(), []);
  const artists = useAsync(() => catalogService.getArtists(), []);
  const followed = artists.data?.filter((a) => lib.isFollowing(a.id)) ?? [];
  const likedTracks = (liked.data ?? []).filter((t) => lib.isLiked(t.id));

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const p = await libraryService.createPlaylist(name);
    playlists.setData((list) => [p, ...(list ?? [])]);
    setCreating(false);
    setName("");
    toast("Playlist created");
  }

  return (
    <div className="pt-10">
      <h1 className="font-display text-5xl">
        <span className="font-black">Your</span> <span className="font-extralight italic">library</span>
      </h1>
      <Tabs<Tab>
        className="mt-8 w-fit"
        value={tab}
        onChange={(t) => {
          setTab(t);
          setOpenPlaylist(null);
        }}
        tabs={[
          { value: "liked", label: <><Heart className="size-3.5" /> Liked</>, count: likedTracks.length },
          { value: "playlists", label: <><ListMusic className="size-3.5" /> Playlists</>, count: playlists.data?.length },
          { value: "history", label: <><Clock3 className="size-3.5" /> History</> },
          { value: "following", label: <><Users className="size-3.5" /> Following</>, count: followed.length },
        ]}
      />

      <div className="mt-10">
        {tab === "liked" &&
          (liked.loading ? <RowsSkeleton /> : likedTracks.length ? <TrackList tracks={likedTracks as Track[]} /> : <EmptyState icon={Heart} title="No liked tracks yet" description="Tap the heart on any track to save it here." />)}

        {tab === "playlists" &&
          (openPlaylist ? (
            <PlaylistView playlist={openPlaylist} onBack={() => setOpenPlaylist(null)} />
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              <button onClick={() => setCreating(true)} className="grid aspect-square place-items-center rounded-3xl border border-dashed border-white/15 text-mist transition hover:border-coral-400 hover:text-cream">
                <span className="flex flex-col items-center gap-2 text-sm"><Plus className="size-6" /> New playlist</span>
              </button>
              {playlists.data?.map((p) => (
                <button key={p.id} onClick={() => setOpenPlaylist(p)} className="group text-left">
                  <div className="relative aspect-square overflow-hidden rounded-3xl">
                    <Image src={p.cover} alt="" fill sizes="20vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="mt-3 font-display font-semibold">{p.name}</p>
                  <p className="text-xs text-mist">{p.trackIds.length} tracks</p>
                </button>
              ))}
            </div>
          ))}

        {tab === "history" &&
          (historyQ.loading ? (
            <RowsSkeleton />
          ) : (
            <div className="space-y-6">
              <TrackList tracks={historyQ.data?.map((h) => h.track) ?? []} numbered={false} />
              <p className="text-xs text-mist">Last played {historyQ.data?.[0] ? timeAgo(historyQ.data[0].playedAt) : ""}</p>
            </div>
          ))}

        {tab === "following" &&
          (followed.length ? (
            <div className="grid grid-cols-3 gap-6 md:grid-cols-6">
              {followed.map((a) => <ArtistCard key={a.id} artist={a} />)}
            </div>
          ) : (
            <EmptyState icon={Users} title="You're not following anyone yet" description="Follow artists to get notified about new releases." />
          ))}
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New playlist">
        <form onSubmit={create} className="space-y-4">
          <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder="Playlist name" className="field" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <RequireAuth>
      <LibraryContent />
    </RequireAuth>
  );
}
