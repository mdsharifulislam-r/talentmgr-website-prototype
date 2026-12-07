/**
 * Domain types shared by the UI, the mock data and the API services.
 * Keep these in sync with the backend DTOs (Express + PostgreSQL).
 */

export type ID = string;
export type ISODate = string;

/* ----------------------------- Users & roles ----------------------------- */

export type Role =
  | "listener"
  | "premium"
  | "emerging_artist"
  | "major_artist"
  | "admin"
  | "finance";

export interface User {
  id: ID;
  name: string;
  email: string;
  avatar: string;
  role: Role;
  /** Set when the user owns an artist profile */
  artistId?: ID;
  isPremium: boolean;
  status: "active" | "suspended";
  joinedAt: ISODate;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}

/* -------------------------------- Artists -------------------------------- */

export type ArtistTier = "emerging" | "major";
export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";

export interface Artist {
  id: ID;
  name: string;
  handle: string;
  tier: ArtistTier;
  avatar: string;
  cover: string;
  bio: string;
  location: string;
  genres: string[];
  followers: number;
  monthlyListeners: number;
  verification: VerificationStatus;
  socials?: { instagram?: string; x?: string; youtube?: string };
  joinedAt: ISODate;
}

/* ----------------------------- Music catalog ----------------------------- */

export type Section = "emerging" | "major" | "collab";
export type ReviewStatus = "draft" | "pending" | "approved" | "rejected" | "removed";

export interface Track {
  id: ID;
  title: string;
  artistIds: ID[];
  /** Display string, e.g. "Nova Reyes ft. Kairo" */
  artistLine: string;
  releaseId: ID;
  section: Section;
  duration: number; // seconds
  audioUrl: string;
  artwork: string;
  plays: number;
  explicit?: boolean;
}

export interface Release {
  id: ID;
  title: string;
  type: "mixtape" | "single" | "album" | "collab";
  section: Section;
  artistId: ID;
  featuredArtistIds?: ID[];
  artwork: string;
  description: string;
  genre: string;
  releasedAt: ISODate;
  trackIds: ID[];
  plays: number;
  likes: number;
  status: ReviewStatus;
  /** Only on collab releases */
  splitSheetId?: ID;
}

export interface Category {
  id: ID;
  name: string;
  slug: string;
  image: string;
  releaseCount: number;
}

export interface Playlist {
  id: ID;
  name: string;
  ownerId: ID;
  cover: string;
  trackIds: ID[];
  createdAt: ISODate;
}

export interface ListeningHistoryItem {
  trackId: ID;
  playedAt: ISODate;
}

/* --------------------------- Upload policy --------------------------- */

export interface UploadEligibility {
  canUpload: boolean;
  lastUploadAt?: ISODate;
  nextEligibleAt?: ISODate;
  windowDays: number; // default 14 (bi-weekly policy)
}

export interface MixtapeSubmission {
  title: string;
  description: string;
  genre: string;
  releaseDate: ISODate;
  artwork: File | null;
  tracks: { title: string; file: File | null; explicit: boolean }[];
  rightsConfirmed: boolean;
}

/* ---------------------------- Collaborations ---------------------------- */

export type CollabStatus =
  | "invited"
  | "accepted"
  | "declined"
  | "in_review"
  | "approved"
  | "released";

export interface CollaborationRequest {
  id: ID;
  title: string;
  fromArtistId: ID;
  toArtistId: ID;
  message: string;
  status: CollabStatus;
  createdAt: ISODate;
  releaseId?: ID;
  splitSheetId?: ID;
}

export type SplitRole =
  | "Primary Artist"
  | "Featured Artist"
  | "Producer"
  | "Songwriter"
  | "Composer"
  | "Engineer";

export interface SplitContributor {
  id: ID;
  name: string;
  artistId?: ID;
  email: string;
  role: SplitRole;
  percentage: number;
  approved: boolean;
  approvedAt?: ISODate;
}

export type SplitSheetStatus = "draft" | "pending_approval" | "approved" | "rejected";

export interface SplitSheet {
  id: ID;
  collaborationId: ID;
  trackTitle: string;
  contributors: SplitContributor[];
  status: SplitSheetStatus;
  submittedAt: ISODate;
  approvedAt?: ISODate;
  history: { at: ISODate; by: string; action: string }[];
}

/* ---------------------------- Subscriptions ---------------------------- */

export interface SubscriptionPlan {
  id: ID;
  name: string;
  price: number;
  interval: "month" | "year";
  tagline: string;
  features: string[];
  highlighted?: boolean;
  active: boolean;
  subscribers: number;
}

export interface Subscription {
  id: ID;
  planId: ID;
  status: "active" | "canceled" | "past_due" | "trialing";
  currentPeriodEnd: ISODate;
  startedAt: ISODate;
  cancelAtPeriodEnd: boolean;
}

export interface Payment {
  id: ID;
  userId: ID;
  description: string;
  amount: number;
  currency: "USD";
  status: "paid" | "pending" | "failed" | "refunded";
  method: string;
  createdAt: ISODate;
  type: "subscription" | "promotion" | "payout";
}

/* ------------------------------ Promotions ------------------------------ */

export type CampaignStatus = "pending" | "scheduled" | "active" | "expired" | "rejected";

export interface PromoCampaign {
  id: ID;
  title: string;
  subtitle: string;
  artistId?: ID;
  image: string;
  ctaLabel: string;
  href: string;
  startsAt: ISODate;
  endsAt: ISODate;
  status: CampaignStatus;
  budget: number;
  impressions: number;
  clicks: number;
}

/* -------------------------------- Community -------------------------------- */

export interface ChatRoom {
  id: ID;
  name: string;
  topic: string;
  premiumOnly: boolean;
  members: number;
  cover: string;
}

export interface ChatMessage {
  id: ID;
  roomId: ID;
  userId: ID;
  userName: string;
  userAvatar: string;
  userRole: Role;
  body: string;
  createdAt: ISODate;
  reported?: boolean;
}

export interface Notification {
  id: ID;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: ISODate;
  kind: "release" | "collab" | "system" | "community" | "payment";
}

/* ------------------------------ Moderation ------------------------------ */

export interface ContentReport {
  id: ID;
  kind: "copyright" | "inappropriate" | "spam" | "message";
  targetType: "track" | "release" | "message" | "artist";
  targetId: ID;
  targetLabel: string;
  reporter: string;
  reason: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  createdAt: ISODate;
}

/* -------------------------------- Finance -------------------------------- */

export interface RevenueRecord {
  id: ID;
  source: "subscription" | "promotion" | "collaboration";
  description: string;
  amount: number;
  period: string; // "2026-11"
  releaseId?: ID;
}

export interface ContributorEarning {
  id: ID;
  contributorName: string;
  artistId?: ID;
  releaseTitle: string;
  role: SplitRole;
  percentage: number;
  grossRevenue: number;
  amount: number;
  status: "pending" | "processing" | "paid";
  period: string;
}

/* -------------------------------- Analytics -------------------------------- */

export interface TimePoint {
  label: string;
  value: number;
}

export interface ArtistAnalytics {
  totalPlays: number;
  playsChange: number;
  followers: number;
  followersChange: number;
  likes: number;
  saves: number;
  eligibleEarnings: number;
  playsSeries: TimePoint[];
  topTracks: { trackId: ID; title: string; plays: number; likes: number }[];
}

export interface AdminOverview {
  totalUsers: number;
  premiumSubscribers: number;
  emergingArtists: number;
  majorArtists: number;
  pendingSubmissions: number;
  pendingVerifications: number;
  openReports: number;
  monthlyRevenue: number;
  revenueSeries: TimePoint[];
  signupsSeries: TimePoint[];
}

/* -------------------------------- Generic -------------------------------- */

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}
