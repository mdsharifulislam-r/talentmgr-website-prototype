/**
 * Public catalog: artists, releases (mixtapes / albums / collabs), tracks,
 * categories, search and promotional banners.
 */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type { Artist, ArtistTier, Category, PromoCampaign, Release, Section, Track } from "@/types";

export interface ReleaseFilters {
  section?: Section;
  genre?: string;
  artistId?: string;
  q?: string;
  sort?: "new" | "popular";
  limit?: number;
}

function filterReleases(f: ReleaseFilters = {}) {
  let list = db.releases.filter((r) => r.status === "approved");
  if (f.section) list = list.filter((r) => r.section === f.section);
  if (f.genre) list = list.filter((r) => r.genre.toLowerCase() === f.genre!.toLowerCase());
  if (f.artistId) list = list.filter((r) => r.artistId === f.artistId || r.featuredArtistIds?.includes(f.artistId!));
  if (f.q) {
    const q = f.q.toLowerCase();
    list = list.filter((r) => r.title.toLowerCase().includes(q) || r.genre.toLowerCase().includes(q));
  }
  list = [...list].sort((a, b) =>
    f.sort === "popular" ? b.plays - a.plays : +new Date(b.releasedAt) - +new Date(a.releasedAt),
  );
  return f.limit ? list.slice(0, f.limit) : list;
}

export const catalogService = {
  getArtists(params: { tier?: ArtistTier; genre?: string; q?: string; limit?: number } = {}): Promise<Artist[]> {
    if (!USE_MOCK) return api.get("/artists", { query: params });
    let list = db.artists;
    if (params.tier) list = list.filter((a) => a.tier === params.tier);
    if (params.genre) list = list.filter((a) => a.genres.some((g) => g.toLowerCase() === params.genre!.toLowerCase()));
    if (params.q) list = list.filter((a) => a.name.toLowerCase().includes(params.q!.toLowerCase()));
    return mock(params.limit ? list.slice(0, params.limit) : list);
  },

  getArtist(id: string): Promise<Artist | null> {
    if (!USE_MOCK) return api.get(`/artists/${id}`);
    return mock(db.artists.find((a) => a.id === id) ?? null);
  },

  getReleases(filters: ReleaseFilters = {}): Promise<Release[]> {
    if (!USE_MOCK) return api.get("/releases", { query: { ...filters } });
    return mock(filterReleases(filters));
  },

  getRelease(id: string): Promise<Release | null> {
    if (!USE_MOCK) return api.get(`/releases/${id}`);
    return mock(db.releases.find((r) => r.id === id) ?? null);
  },

  getTracks(ids: string[]): Promise<Track[]> {
    if (!USE_MOCK) return api.get("/tracks", { query: { ids: ids.join(",") } });
    return mock(ids.map((id) => db.tracks.find((t) => t.id === id)).filter(Boolean) as Track[]);
  },

  getTopTracks(section?: Section, limit = 10): Promise<Track[]> {
    if (!USE_MOCK) return api.get("/tracks/top", { query: { section, limit } });
    const list = db.tracks.filter((t) => !section || t.section === section).sort((a, b) => b.plays - a.plays);
    return mock(list.slice(0, limit));
  },

  getCategories(): Promise<Category[]> {
    if (!USE_MOCK) return api.get("/categories");
    return mock(db.categories);
  },

  getActivePromotions(): Promise<PromoCampaign[]> {
    if (!USE_MOCK) return api.get("/promotions/active");
    return mock(db.campaigns.filter((c) => c.status === "active"));
  },

  /** Record a banner impression/click for promo analytics. */
  trackPromo(id: string, event: "impression" | "click"): Promise<void> {
    if (!USE_MOCK) return api.post(`/promotions/${id}/${event}`);
    return mock(undefined, 0);
  },

  async search(q: string): Promise<{ artists: Artist[]; releases: Release[]; tracks: Track[] }> {
    if (!USE_MOCK) return api.get("/search", { query: { q } });
    const term = q.trim().toLowerCase();
    if (!term) return mock({ artists: [], releases: [], tracks: [] });
    return mock({
      artists: db.artists.filter((a) => a.name.toLowerCase().includes(term) || a.genres.some((g) => g.toLowerCase().includes(term))),
      releases: filterReleases({ q: term }),
      tracks: db.tracks.filter((t) => t.title.toLowerCase().includes(term) || t.artistLine.toLowerCase().includes(term)).slice(0, 12),
    });
  },

  /** Report content (copyright / inappropriate). */
  reportContent(payload: { targetType: string; targetId: string; kind: string; reason: string }): Promise<void> {
    if (!USE_MOCK) return api.post("/reports", payload);
    return mock(undefined);
  },
};
