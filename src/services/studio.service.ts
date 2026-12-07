/**
 * Artist studio (emerging + major artists): uploads with the bi-weekly
 * policy, releases, collaborations, split sheets, analytics and earnings.
 */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type {
  Artist,
  ArtistAnalytics,
  CollaborationRequest,
  ContributorEarning,
  MixtapeSubmission,
  PromoCampaign,
  Release,
  SplitContributor,
  SplitSheet,
  UploadEligibility,
} from "@/types";

export const studioService = {
  getUploadEligibility(): Promise<UploadEligibility> {
    if (!USE_MOCK) return api.get("/studio/upload-eligibility");
    return mock({ canUpload: true, lastUploadAt: "2026-11-20T12:00:00.000Z", nextEligibleAt: "2026-12-04T12:00:00.000Z", windowDays: 14 });
  },

  /** Multipart upload: artwork + audio files + JSON metadata. */
  submitMixtape(data: MixtapeSubmission, onProgress?: (pct: number) => void): Promise<Release> {
    if (!USE_MOCK) {
      const fd = new FormData();
      fd.append("meta", JSON.stringify({ ...data, artwork: undefined, tracks: data.tracks.map((t) => ({ title: t.title, explicit: t.explicit })) }));
      if (data.artwork) fd.append("artwork", data.artwork);
      data.tracks.forEach((t, i) => t.file && fd.append(`track_${i}`, t.file));
      return api.post("/studio/releases", fd);
    }
    return new Promise((resolve) => {
      let p = 0;
      const iv = setInterval(() => {
        p = Math.min(100, p + 12);
        onProgress?.(p);
        if (p === 100) {
          clearInterval(iv);
          resolve({ ...db.pendingSubmissions[0], title: data.title, status: "pending" });
        }
      }, 180);
    });
  },

  getMyReleases(artistId: string): Promise<Release[]> {
    if (!USE_MOCK) return api.get("/studio/releases");
    const mine = db.releases.filter((r) => r.artistId === artistId || r.featuredArtistIds?.includes(artistId));
    const pending = db.pendingSubmissions.filter((r) => r.artistId === artistId);
    return mock([...pending, ...mine]);
  },

  getAnalytics(range: "7d" | "30d" | "90d" = "30d"): Promise<ArtistAnalytics> {
    if (!USE_MOCK) return api.get("/studio/analytics", { query: { range } });
    return mock(db.artistAnalytics);
  },

  getCollaborations(artistId: string): Promise<CollaborationRequest[]> {
    if (!USE_MOCK) return api.get("/studio/collaborations");
    return mock(db.collaborations.filter((c) => c.fromArtistId === artistId || c.toArtistId === artistId));
  },

  inviteCollaborator(payload: { toArtistId: string; title: string; message: string }): Promise<CollaborationRequest> {
    if (!USE_MOCK) return api.post("/studio/collaborations", payload);
    return mock({ id: `col-${Date.now()}`, fromArtistId: "me", status: "invited", createdAt: new Date().toISOString(), ...payload });
  },

  respondToCollaboration(id: string, accept: boolean): Promise<CollaborationRequest> {
    if (!USE_MOCK) return api.post(`/studio/collaborations/${id}/${accept ? "accept" : "decline"}`);
    const c = db.collaborations.find((x) => x.id === id)!;
    return mock({ ...c, status: accept ? "accepted" : "declined" });
  },

  getSplitSheets(artistId: string): Promise<SplitSheet[]> {
    if (!USE_MOCK) return api.get("/studio/split-sheets");
    return mock(db.splitSheets.filter((s) => s.contributors.some((c) => c.artistId === artistId)));
  },

  saveSplitSheet(payload: { collaborationId: string; trackTitle: string; contributors: Omit<SplitContributor, "id" | "approved">[]; submit: boolean }): Promise<SplitSheet> {
    if (!USE_MOCK) return api.post("/studio/split-sheets", payload);
    return mock({
      id: `ss-${Date.now()}`,
      collaborationId: payload.collaborationId,
      trackTitle: payload.trackTitle,
      status: payload.submit ? "pending_approval" : "draft",
      submittedAt: new Date().toISOString(),
      contributors: payload.contributors.map((c, i) => ({ ...c, id: `c${i}`, approved: false })),
      history: [{ at: new Date().toISOString(), by: "You", action: payload.submit ? "Submitted split sheet" : "Saved draft" }],
    });
  },

  approveMySplit(sheetId: string): Promise<void> {
    if (!USE_MOCK) return api.post(`/studio/split-sheets/${sheetId}/approve`);
    return mock(undefined);
  },

  getEarnings(artistId: string): Promise<ContributorEarning[]> {
    if (!USE_MOCK) return api.get("/studio/earnings");
    return mock(db.contributorEarnings.filter((e) => e.artistId === artistId));
  },

  updateProfile(payload: Partial<Artist>): Promise<Artist> {
    if (!USE_MOCK) return api.patch("/studio/profile", payload);
    return mock({ ...db.artists[0], ...payload });
  },

  requestVerification(fd: FormData): Promise<void> {
    if (!USE_MOCK) return api.post("/studio/verification", fd);
    return mock(undefined, 600);
  },

  getMyCampaigns(artistId: string): Promise<PromoCampaign[]> {
    if (!USE_MOCK) return api.get("/studio/promotions");
    return mock(db.campaigns.filter((c) => c.artistId === artistId || c.artistId === "a7"));
  },

  submitCampaign(fd: FormData): Promise<PromoCampaign> {
    if (!USE_MOCK) return api.post("/studio/promotions", fd);
    return mock({ ...db.campaigns[3], id: `pc-${Date.now()}`, status: "pending" }, 600);
  },

  postAnnouncement(body: string): Promise<void> {
    if (!USE_MOCK) return api.post("/studio/announcements", { body });
    return mock(undefined);
  },
};
