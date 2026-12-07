/** Listener library: likes, follows, playlists, history, notifications. */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type { ListeningHistoryItem, Notification, Playlist, Track } from "@/types";

export const libraryService = {
  getLikedTracks(): Promise<Track[]> {
    if (!USE_MOCK) return api.get("/me/likes");
    return mock(db.likedTrackIds.map((id) => db.tracks.find((t) => t.id === id)!).filter(Boolean));
  },
  toggleLike(trackId: string, liked: boolean): Promise<void> {
    if (!USE_MOCK) return liked ? api.post(`/tracks/${trackId}/like`) : api.delete(`/tracks/${trackId}/like`);
    return mock(undefined, 0);
  },
  toggleFollow(artistId: string, follow: boolean): Promise<void> {
    if (!USE_MOCK) return follow ? api.post(`/artists/${artistId}/follow`) : api.delete(`/artists/${artistId}/follow`);
    return mock(undefined, 0);
  },
  getFollowing(): Promise<string[]> {
    if (!USE_MOCK) return api.get("/me/following");
    return mock(["a1", "a3", "a7", "m3"]);
  },
  getPlaylists(): Promise<Playlist[]> {
    if (!USE_MOCK) return api.get("/me/playlists");
    return mock(db.playlists);
  },
  createPlaylist(name: string): Promise<Playlist> {
    if (!USE_MOCK) return api.post("/me/playlists", { name });
    return mock({ id: `pl-${Date.now()}`, name, ownerId: "me", cover: db.playlists[0].cover, trackIds: [], createdAt: new Date().toISOString() });
  },
  addToPlaylist(playlistId: string, trackId: string): Promise<void> {
    if (!USE_MOCK) return api.post(`/me/playlists/${playlistId}/tracks`, { trackId });
    return mock(undefined);
  },
  getHistory(): Promise<(ListeningHistoryItem & { track: Track })[]> {
    if (!USE_MOCK) return api.get("/me/history");
    return mock(db.history.map((h) => ({ ...h, track: db.tracks.find((t) => t.id === h.trackId)! })));
  },
  /** Called by the player when a track passes the play threshold. */
  recordPlay(trackId: string): Promise<void> {
    if (!USE_MOCK) return api.post(`/tracks/${trackId}/play`);
    return mock(undefined, 0);
  },
  getNotifications(): Promise<Notification[]> {
    if (!USE_MOCK) return api.get("/me/notifications");
    return mock(db.notifications);
  },
  markNotificationsRead(): Promise<void> {
    if (!USE_MOCK) return api.post("/me/notifications/read-all");
    return mock(undefined, 0);
  },
};
