"use client";

/** Liked tracks + followed artists, shared so every heart/follow button stays in sync. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { libraryService } from "@/services";
import { useAuth } from "./auth-context";
import { useToast } from "./toast-context";

interface LibraryValue {
  isLiked(trackId: string): boolean;
  toggleLike(trackId: string): void;
  isFollowing(artistId: string): boolean;
  toggleFollow(artistId: string): void;
}

const EMPTY: ReadonlySet<string> = new Set();

const LibraryContext = createContext<LibraryValue | null>(null);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  // State is tagged with the user it belongs to, so logging out (or switching
  // accounts) shows an empty library without resetting state in an effect.
  const [store, setStore] = useState<{ userId: string | null; liked: Set<string>; following: Set<string> }>({ userId: null, liked: new Set(), following: new Set() });
  const userId = user?.id ?? null;
  const mine = store.userId === userId && userId !== null;
  const liked = mine ? store.liked : EMPTY;
  const following = mine ? store.following : EMPTY;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([libraryService.getLikedTracks(), libraryService.getFollowing()]).then(([tracks, ids]) => {
      if (active) setStore({ userId, liked: new Set(tracks.map((t) => t.id)), following: new Set(ids) });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const update = useCallback(
    (key: "liked" | "following", fn: (s: Set<string>) => Set<string>) =>
      setStore((st) => {
      const base = st.userId === userId ? st : { userId, liked: new Set<string>(), following: new Set<string>() };
        return { ...base, [key]: fn(base[key]) };
      }),
    [userId],
  );

  const requireUser = useCallback(() => {
    if (!user) {
      toast("Log in to save music and follow artists", "info");
      return false;
    }
    return true;
  }, [user, toast]);

  const value = useMemo<LibraryValue>(
    () => ({
      isLiked: (id) => liked.has(id),
      isFollowing: (id) => following.has(id),
      toggleLike(id) {
        if (!requireUser()) return;
        const next = !liked.has(id);
        update("liked", (s) => {
          const n = new Set(s);
          if (next) n.add(id);
          else n.delete(id);
          return n;
        });
        libraryService.toggleLike(id, next).catch(() => toast("Couldn't update like", "error"));
      },
      toggleFollow(id) {
        if (!requireUser()) return;
        const next = !following.has(id);
        update("following", (s) => {
          const n = new Set(s);
          if (next) n.add(id);
          else n.delete(id);
          return n;
        });
        toast(next ? "Following artist" : "Unfollowed artist", "info");
        libraryService.toggleFollow(id, next).catch(() => toast("Couldn't update follow", "error"));
      },
    }),
    [liked, following, requireUser, toast, update],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside <LibraryProvider>");
  return ctx;
}
