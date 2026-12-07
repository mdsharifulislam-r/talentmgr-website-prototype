/** Administrative dashboard + finance. All routes require admin/finance roles. */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type {
  AdminOverview,
  Artist,
  ChatMessage,
  ContentReport,
  ContributorEarning,
  PromoCampaign,
  Release,
  RevenueRecord,
  SplitSheet,
  SubscriptionPlan,
  User,
  CollaborationRequest,
} from "@/types";

export const adminService = {
  getOverview(): Promise<AdminOverview> {
    if (!USE_MOCK) return api.get("/admin/overview");
    return mock(db.adminOverview);
  },

  /* Users */
  getUsers(params: { q?: string; role?: string } = {}): Promise<User[]> {
    if (!USE_MOCK) return api.get("/admin/users", { query: params });
    return mock(db.users);
  },
  setUserStatus(id: string, status: User["status"]): Promise<void> {
    if (!USE_MOCK) return api.patch(`/admin/users/${id}`, { status });
    return mock(undefined);
  },

  /* Artists & verification */
  getArtists(tier?: Artist["tier"]): Promise<Artist[]> {
    if (!USE_MOCK) return api.get("/admin/artists", { query: { tier } });
    return mock(tier ? db.artists.filter((a) => a.tier === tier) : db.artists);
  },
  setVerification(artistId: string, status: Artist["verification"], note?: string): Promise<void> {
    if (!USE_MOCK) return api.patch(`/admin/artists/${artistId}/verification`, { status, note });
    return mock(undefined);
  },
  setArtistTier(artistId: string, tier: Artist["tier"]): Promise<void> {
    if (!USE_MOCK) return api.patch(`/admin/artists/${artistId}`, { tier });
    return mock(undefined);
  },

  /* Music submissions */
  getSubmissions(): Promise<Release[]> {
    if (!USE_MOCK) return api.get("/admin/submissions");
    return mock(db.pendingSubmissions);
  },
  getAllReleases(): Promise<Release[]> {
    if (!USE_MOCK) return api.get("/admin/releases");
    return mock(db.releases);
  },
  reviewSubmission(id: string, decision: "approved" | "rejected", note?: string): Promise<void> {
    if (!USE_MOCK) return api.post(`/admin/submissions/${id}/review`, { decision, note });
    return mock(undefined);
  },
  removeRelease(id: string): Promise<void> {
    if (!USE_MOCK) return api.delete(`/admin/releases/${id}`);
    return mock(undefined);
  },
  getUploadPolicy(): Promise<{ windowDays: number; maxTracks: number; maxFileMb: number }> {
    if (!USE_MOCK) return api.get("/admin/settings/upload-policy");
    return mock({ windowDays: 14, maxTracks: 20, maxFileMb: 50 });
  },
  updateUploadPolicy(p: { windowDays: number; maxTracks: number; maxFileMb: number }): Promise<void> {
    if (!USE_MOCK) return api.put("/admin/settings/upload-policy", p);
    return mock(undefined);
  },

  /* Collaborations & split sheets */
  getCollaborations(): Promise<CollaborationRequest[]> {
    if (!USE_MOCK) return api.get("/admin/collaborations");
    return mock(db.collaborations);
  },
  getSplitSheets(): Promise<SplitSheet[]> {
    if (!USE_MOCK) return api.get("/admin/split-sheets");
    return mock(db.splitSheets);
  },
  reviewSplitSheet(id: string, decision: "approved" | "rejected"): Promise<void> {
    if (!USE_MOCK) return api.post(`/admin/split-sheets/${id}/review`, { decision });
    return mock(undefined);
  },

  /* Subscriptions */
  getPlans(): Promise<SubscriptionPlan[]> {
    if (!USE_MOCK) return api.get("/admin/plans");
    return mock(db.plans);
  },
  savePlan(plan: SubscriptionPlan): Promise<SubscriptionPlan> {
    if (!USE_MOCK) return plan.id ? api.put(`/admin/plans/${plan.id}`, plan) : api.post("/admin/plans", plan);
    return mock(plan);
  },

  /* Promotions */
  getCampaigns(): Promise<PromoCampaign[]> {
    if (!USE_MOCK) return api.get("/admin/promotions");
    return mock(db.campaigns);
  },
  reviewCampaign(id: string, status: PromoCampaign["status"]): Promise<void> {
    if (!USE_MOCK) return api.patch(`/admin/promotions/${id}`, { status });
    return mock(undefined);
  },

  /* Moderation */
  getReports(kind?: ContentReport["kind"]): Promise<ContentReport[]> {
    if (!USE_MOCK) return api.get("/admin/reports", { query: { kind } });
    return mock(kind ? db.reports.filter((r) => r.kind === kind) : db.reports);
  },
  resolveReport(id: string, status: ContentReport["status"], action?: "remove_content" | "warn" | "none"): Promise<void> {
    if (!USE_MOCK) return api.patch(`/admin/reports/${id}`, { status, action });
    return mock(undefined);
  },
  getFlaggedMessages(): Promise<ChatMessage[]> {
    if (!USE_MOCK) return api.get("/admin/community/flagged");
    return mock(db.chatMessages.slice(0, 4).map((m) => ({ ...m, reported: true })));
  },
  deleteMessage(id: string): Promise<void> {
    if (!USE_MOCK) return api.delete(`/admin/community/messages/${id}`);
    return mock(undefined);
  },

  /* Finance */
  getRevenue(period?: string): Promise<RevenueRecord[]> {
    if (!USE_MOCK) return api.get("/finance/revenue", { query: { period } });
    return mock(db.revenueRecords);
  },
  getContributorEarnings(period?: string): Promise<ContributorEarning[]> {
    if (!USE_MOCK) return api.get("/finance/earnings", { query: { period } });
    return mock(db.contributorEarnings);
  },
  markPayout(id: string, status: ContributorEarning["status"]): Promise<void> {
    if (!USE_MOCK) return api.patch(`/finance/earnings/${id}`, { status });
    return mock(undefined);
  },
  exportReport(kind: "revenue" | "earnings" | "users" | "activity", period: string): Promise<{ url: string }> {
    if (!USE_MOCK) return api.post("/admin/reports/export", { kind, period });
    return mock({ url: "#" }, 800);
  },
};
