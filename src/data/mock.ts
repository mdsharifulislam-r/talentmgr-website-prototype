/**
 * Mock dataset used while NEXT_PUBLIC_USE_MOCK=true.
 * Every entity here mirrors a type in src/types and the shape the REST API
 * is expected to return. Delete or ignore once the backend is connected.
 * All artists, users and releases are fictional.
 */
import { IMG, unsplash } from "@/lib/images";
import type {
  AdminOverview,
  Artist,
  ArtistAnalytics,
  Category,
  ChatMessage,
  ChatRoom,
  CollaborationRequest,
  ContentReport,
  ContributorEarning,
  ListeningHistoryItem,
  Notification,
  Payment,
  Playlist,
  PromoCampaign,
  Release,
  RevenueRecord,
  SplitSheet,
  Subscription,
  SubscriptionPlan,
  Track,
  User,
} from "@/types";

const audio = (n: number) =>
  `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(n % 16) + 1}.mp3`;

/* --------------------------------- Artists --------------------------------- */

type ArtistSeed = [id: string, name: string, tier: Artist["tier"], avatar: string, cover: string, location: string, genres: string[], followers: number, verification: Artist["verification"]];

const artistSeeds: ArtistSeed[] = [
  ["a1", "Nova Reyes", "emerging", IMG.p1, IMG.pinkSmoke, "Atlanta, GA", ["R&B", "Soul"], 18400, "verified"],
  ["a2", "Kairo Blaze", "emerging", IMG.p2, IMG.redStage, "Houston, TX", ["Hip-Hop", "Trap"], 26100, "verified"],
  ["a3", "Lumi Asante", "emerging", IMG.p3, IMG.festival, "Newark, NJ", ["Afrobeats", "Dancehall"], 12950, "verified"],
  ["a4", "Dex Monroe", "emerging", IMG.p4, IMG.purpleCrowd, "Memphis, TN", ["Trap", "Hip-Hop"], 9400, "pending"],
  ["a5", "Juniper Vale", "emerging", IMG.p5, IMG.acoustic, "Portland, OR", ["Indie Pop", "Alternative"], 7300, "verified"],
  ["a6", "Theo Okafor", "emerging", IMG.p6, IMG.sax, "Chicago, IL", ["Neo-Soul", "Jazz"], 15200, "verified"],
  ["a7", "Sable Kim", "emerging", IMG.p7, IMG.blueStage, "Los Angeles, CA", ["Alt R&B", "Electronic"], 21800, "verified"],
  ["a8", "Mars Delgado", "emerging", IMG.p8, IMG.goldCrowd, "Bronx, NY", ["Drill", "Hip-Hop"], 5600, "unverified"],
  ["m1", "Aurelia Grand", "major", IMG.p9, IMG.concert, "London, UK", ["Pop", "R&B"], 4_200_000, "verified"],
  ["m2", "Odyssey King", "major", IMG.p10, IMG.lights, "Brooklyn, NY", ["Hip-Hop"], 6_800_000, "verified"],
  ["m3", "Velvet Harbor", "major", IMG.p11, IMG.concert2, "Toronto, CA", ["R&B", "Soul"], 3_100_000, "verified"],
  ["m4", "Marisol Vey", "major", IMG.p12, IMG.festival2, "Miami, FL", ["Latin Pop", "Reggaeton"], 5_450_000, "verified"],
  ["m5", "Echo Saint", "major", IMG.p13, IMG.crowd2, "Nashville, TN", ["Alternative", "Rock"], 2_750_000, "verified"],
  ["m6", "Ivy Lennox", "major", IMG.p14, IMG.concert3, "Los Angeles, CA", ["Pop", "Electronic"], 3_900_000, "verified"],
];

const bios: Record<string, string> = {
  a1: "Velvet vocals over late-night chords. Nova writes about growing up between two cities and never quite belonging to either.",
  a2: "Houston-born lyricist blending chopped-and-screwed roots with high-energy trap production.",
  a3: "Afrobeats with a Jersey edge  Lumi's mixtapes are built for summer rooftops and long drives.",
  a4: "Memphis producer-rapper with a basement studio and a stack of hard-hitting 808s.",
  a5: "Bedroom-pop songwriter making hazy, guitar-led songs about small towns and big feelings.",
  a6: "Saxophonist turned singer. Theo fuses live jazz musicianship with modern neo-soul grooves.",
  a7: "Synth-washed alt R&B from LA. Sable produces, writes and mixes every record herself.",
  a8: "Bronx drill newcomer with sharp storytelling and relentless work ethic.",
};

export const artists: Artist[] = artistSeeds.map(([id, name, tier, avatar, cover, location, genres, followers, verification], i) => ({
  id,
  name,
  handle: "@" + name.toLowerCase().replace(/\s+/g, ""),
  tier,
  avatar: unsplash(avatar, 400, 400),
  cover: unsplash(cover, 1600, 600),
  bio:
    bios[id] ??
    `${name} is one of the defining voices in ${genres[0]}, with chart-topping records and sold-out tours across the world.`,
  location,
  genres,
  followers,
  monthlyListeners: Math.round(followers * (1.6 + (i % 3) * 0.4)),
  verification,
  socials: { instagram: "#", x: "#", youtube: "#" },
  joinedAt: `202${4 + (i % 3)}-0${(i % 9) + 1}-12T10:00:00.000Z`,
}));

/* -------------------------------- Releases -------------------------------- */

type ReleaseSeed = [id: string, title: string, type: Release["type"], artistId: string, art: string, genre: string, date: string, trackTitles: string[], featured?: string[]];

const releaseSeeds: ReleaseSeed[] = [
  // Emerging mixtapes
  ["r1", "Midnight in Two Cities", "mixtape", "a1", IMG.pinkSmoke, "R&B", "2026-11-22", ["Peachtree Lights", "Neon Prayer", "Two Cities", "Slow Burn", "Call Me Back"]],
  ["r2", "Southside Static", "mixtape", "a2", IMG.redStage, "Hip-Hop", "2026-11-18", ["Static", "Screwed Up Sunday", "Pressure", "Gold Teeth Glow"]],
  ["r3", "Rooftop Season", "mixtape", "a3", IMG.festival, "Afrobeats", "2026-11-12", ["Rooftop", "Jersey Jollof", "Ginger Wine", "Wahala Free", "Sunset Drive", "Lagos Line"]],
  ["r4", "Basement Tapes Vol. 2", "mixtape", "a4", IMG.orangeTape, "Trap", "2026-11-05", ["808 Diary", "Beale Street Ghost", "No Days Off"]],
  ["r5", "Small Town Static", "mixtape", "a5", IMG.acoustic, "Indie Pop", "2026-10-30", ["Porchlight", "Gas Station Roses", "Rainy Exit", "Postcards"]],
  ["r6", "Brass & Velvet", "mixtape", "a6", IMG.sax, "Neo-Soul", "2026-10-24", ["Blue Hour", "Lakeshore", "Brass & Velvet", "Hold the Note", "Southside Psalm"]],
  ["r7", "Analog Heart", "mixtape", "a7", IMG.blueStage, "Alt R&B", "2026-11-26", ["Analog Heart", "Glass Room", "405 Afterglow", "Static Kiss"]],
  ["r8", "Concrete Diaries", "mixtape", "a8", IMG.goldCrowd, "Drill", "2026-11-20", ["Concrete", "Grand Concourse", "Late Train"]],
  ["r9", "Sunday Service Tape", "mixtape", "a1", IMG.colorVinyl, "Soul", "2026-09-28", ["Hallelujah Hum", "Choir Kid", "Grace Notes"]],
  ["r10", "Cassette Weather", "mixtape", "a5", IMG.cassette, "Alternative", "2026-09-15", ["Cassette Weather", "Fog Lines", "Paper Moon"]],
  // Major artist releases
  ["r11", "Gilded Hours", "album", "m1", IMG.concert, "Pop", "2026-10-10", ["Gilded", "Champagne Ceiling", "Westbound", "Diamond Static", "Afterparty Hymn", "Gilded Hours"]],
  ["r12", "Crown Heights", "album", "m2", IMG.lights, "Hip-Hop", "2026-11-01", ["Crown Heights", "Throne Talk", "Brownstone", "Empire Waltz", "Kings County"]],
  ["r13", "Harbor Lights", "album", "m3", IMG.concert2, "R&B", "2026-09-20", ["Harbor Lights", "Undertow", "Lighthouse", "Satin"]],
  ["r14", "Fuego Lento", "single", "m4", IMG.festival2, "Latin Pop", "2026-11-15", ["Fuego Lento", "Fuego Lento (Acoustic)"]],
  ["r15", "Wildfire Cathedral", "album", "m5", IMG.fireGuitar, "Rock", "2026-08-30", ["Wildfire", "Cathedral", "Ashes & Amps", "Holy Noise"]],
  ["r16", "Neon Saint", "album", "m6", IMG.crowd2, "Electronic", "2026-10-28", ["Neon Saint", "Hologram Heart", "Midnight Mall", "Satellite"]],
  // Special collaborations
  ["r17", "Two Worlds", "collab", "m3", IMG.studio, "R&B", "2026-11-24", ["Two Worlds"], ["a1"]],
  ["r18", "Crown & Concrete", "collab", "m2", IMG.purpleCrowd, "Hip-Hop", "2026-11-10", ["Crown & Concrete", "Bridge Burner"], ["a8", "a2"]],
  ["r19", "Lagos to London", "collab", "m1", IMG.colorVinyl, "Afrobeats", "2026-10-18", ["Lagos to London"], ["a3"]],
  ["r20", "Holy Noise (Remix)", "collab", "m5", IMG.shredder, "Alternative", "2026-11-02", ["Holy Noise (Remix)"], ["a5"]],
];

const sectionOf = (type: Release["type"], artistId: string): Release["section"] =>
  type === "collab" ? "collab" : artistId.startsWith("m") ? "major" : "emerging";

const artistName = (id: string) => artists.find((a) => a.id === id)?.name ?? "Unknown";

export const tracks: Track[] = [];
export const releases: Release[] = releaseSeeds.map(([id, title, type, artistId, art, genre, date, trackTitles, featured], ri) => {
  const section = sectionOf(type, artistId);
  const artwork = unsplash(art, 600, 600);
  const trackIds = trackTitles.map((t, ti) => {
    const trackId = `${id}-t${ti + 1}`;
    tracks.push({
      id: trackId,
      title: t,
      artistIds: [artistId, ...(featured ?? [])],
      artistLine: featured?.length
        ? `${artistName(artistId)} ft. ${featured.map(artistName).join(" & ")}`
        : artistName(artistId),
      releaseId: id,
      section,
      duration: 150 + ((ri * 37 + ti * 53) % 140),
      audioUrl: audio(ri + ti),
      artwork,
      plays: section === "major" ? 900_000 + ((ri * 7919 + ti * 104729) % 4_000_000) : 2_000 + ((ri * 7919 + ti * 3301) % 90_000),
      explicit: genre === "Hip-Hop" || genre === "Drill" || genre === "Trap",
    });
    return trackId;
  });
  return {
    id,
    title,
    type,
    section,
    artistId,
    featuredArtistIds: featured,
    artwork,
    description:
      type === "mixtape"
        ? `A ${trackTitles.length}-track ${genre.toLowerCase()} mixtape. Recorded independently and released for discovery on the platform.`
        : type === "collab"
          ? `A special collaboration bridging major and independent talent. Revenue is shared according to an approved split sheet.`
          : `The latest ${type} from ${artistName(artistId)}. Available to premium subscribers.`,
    genre,
    releasedAt: `${date}T12:00:00.000Z`,
    trackIds,
    plays: trackIds.reduce((s, tid) => s + (tracks.find((t) => t.id === tid)?.plays ?? 0), 0),
    likes: 300 + ((ri * 911) % 12000),
    status: "approved",
    splitSheetId: type === "collab" ? `ss-${id}` : undefined,
  };
});

/* ------------------------------- Categories ------------------------------- */

export const categories: Category[] = [
  ["Hip-Hop", IMG.redStage],
  ["R&B", IMG.pinkSmoke],
  ["Afrobeats", IMG.festival],
  ["Neo-Soul", IMG.sax],
  ["Indie Pop", IMG.acoustic],
  ["Trap", IMG.orangeTape],
  ["Alternative", IMG.shredder],
  ["Electronic", IMG.dj],
].map(([name, img], i) => ({
  id: `c${i + 1}`,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  image: unsplash(img, 500, 500),
  releaseCount: 12 + ((i * 17) % 60),
}));

/* --------------------------------- Users --------------------------------- */

export const users: User[] = [
  { id: "u1", name: "Jordan Ellis", email: "jordan@example.com", avatar: unsplash(IMG.p15, 200, 200), role: "listener", isPremium: false, status: "active", joinedAt: "2026-03-02T10:00:00.000Z" },
  { id: "u2", name: "Priya Shah", email: "priya@example.com", avatar: unsplash(IMG.p5, 200, 200), role: "premium", isPremium: true, status: "active", joinedAt: "2026-01-14T10:00:00.000Z" },
  { id: "u3", name: "Nova Reyes", email: "nova@example.com", avatar: unsplash(IMG.p1, 200, 200), role: "emerging_artist", artistId: "a1", isPremium: true, status: "active", joinedAt: "2025-11-20T10:00:00.000Z" },
  { id: "u4", name: "Velvet Harbor", email: "velvet@example.com", avatar: unsplash(IMG.p11, 200, 200), role: "major_artist", artistId: "m3", isPremium: true, status: "active", joinedAt: "2025-06-01T10:00:00.000Z" },
  { id: "u5", name: "Alex Morgan", email: "admin@example.com", avatar: unsplash(IMG.p4, 200, 200), role: "admin", isPremium: true, status: "active", joinedAt: "2025-01-01T10:00:00.000Z" },
  { id: "u6", name: "Sam Rivera", email: "finance@example.com", avatar: unsplash(IMG.p6, 200, 200), role: "finance", isPremium: false, status: "active", joinedAt: "2025-02-01T10:00:00.000Z" },
  { id: "u7", name: "Kairo Blaze", email: "kairo@example.com", avatar: unsplash(IMG.p2, 200, 200), role: "emerging_artist", artistId: "a2", isPremium: false, status: "active", joinedAt: "2026-02-11T10:00:00.000Z" },
  { id: "u8", name: "Casey Turner", email: "casey@example.com", avatar: unsplash(IMG.p13, 200, 200), role: "listener", isPremium: false, status: "suspended", joinedAt: "2026-05-19T10:00:00.000Z" },
  { id: "u9", name: "Mia Chen", email: "mia@example.com", avatar: unsplash(IMG.p7, 200, 200), role: "premium", isPremium: true, status: "active", joinedAt: "2026-07-07T10:00:00.000Z" },
  { id: "u10", name: "Dex Monroe", email: "dex@example.com", avatar: unsplash(IMG.p4, 200, 200), role: "emerging_artist", artistId: "a4", isPremium: false, status: "active", joinedAt: "2026-08-22T10:00:00.000Z" },
];

/* ----------------------------- Subscriptions ----------------------------- */

export const plans: SubscriptionPlan[] = [
  {
    id: "plan-free",
    name: "Listener",
    price: 0,
    interval: "month",
    tagline: "Discover the next wave, free forever.",
    features: ["Unlimited emerging-artist mixtapes", "Follow artists & build playlists", "Public community rooms", "Release notifications"],
    active: true,
    subscribers: 48210,
  },
  {
    id: "plan-premium",
    name: "Premium",
    price: 9.99,
    interval: "month",
    tagline: "Major artists, exclusive collabs, zero limits.",
    features: ["Everything in Listener", "Full major-artist catalog", "Special collaboration releases", "Premium community rooms", "Early access to drops"],
    highlighted: true,
    active: true,
    subscribers: 9120,
  },
  {
    id: "plan-annual",
    name: "Premium Annual",
    price: 99,
    interval: "year",
    tagline: "Two months on us when you go yearly.",
    features: ["Everything in Premium", "2 months free", "Exclusive annual-member badge", "Priority support"],
    active: true,
    subscribers: 2340,
  },
];

export const currentSubscription: Subscription = {
  id: "sub-1",
  planId: "plan-premium",
  status: "active",
  startedAt: "2026-01-14T10:00:00.000Z",
  currentPeriodEnd: "2026-12-14T10:00:00.000Z",
  cancelAtPeriodEnd: false,
};

export const payments: Payment[] = Array.from({ length: 10 }, (_, i) => {
  const month = 11 - i;
  const date = month > 0 ? `2026-${String(month).padStart(2, "0")}-14` : `2025-${String(12 + month).padStart(2, "0")}-14`;
  return {
    id: `pay-${i + 1}`,
    userId: "u2",
    description: i === 3 ? "Promo campaign  Rooftop Season" : "Premium monthly",
    amount: i === 3 ? 49 : 9.99,
    currency: "USD",
    status: i === 6 ? "failed" : "paid",
    method: "Visa •••• 4242",
    createdAt: `${date}T10:00:00.000Z`,
    type: i === 3 ? "promotion" : "subscription",
  };
});

/* ------------------------------- Promotions ------------------------------- */

export const campaigns: PromoCampaign[] = [
  { id: "pc1", title: "Analog Heart is out now", subtitle: "Sable Kim's synth-washed new mixtape", artistId: "a7", image: unsplash(IMG.blueStage, 1600, 500), ctaLabel: "Listen now", href: "/releases/r7", startsAt: "2026-11-26T00:00:00.000Z", endsAt: "2026-12-10T00:00:00.000Z", status: "active", budget: 120, impressions: 48210, clicks: 2210 },
  { id: "pc2", title: "Two Worlds  Velvet Harbor × Nova Reyes", subtitle: "A special collaboration, exclusive to Premium", artistId: "m3", image: unsplash(IMG.studio, 1600, 500), ctaLabel: "Play the collab", href: "/releases/r17", startsAt: "2026-11-24T00:00:00.000Z", endsAt: "2026-12-08T00:00:00.000Z", status: "active", budget: 300, impressions: 91240, clicks: 6120 },
  { id: "pc3", title: "Rooftop Season", subtitle: "Lumi Asante brings the summer back", artistId: "a3", image: unsplash(IMG.festival, 1600, 500), ctaLabel: "Stream it", href: "/releases/r3", startsAt: "2026-11-12T00:00:00.000Z", endsAt: "2026-12-12T00:00:00.000Z", status: "active", budget: 49, impressions: 30500, clicks: 1290 },
  { id: "pc4", title: "Concrete Diaries", subtitle: "Mars Delgado  debut mixtape", artistId: "a8", image: unsplash(IMG.goldCrowd, 1600, 500), ctaLabel: "Listen", href: "/releases/r8", startsAt: "2026-12-12T00:00:00.000Z", endsAt: "2026-12-26T00:00:00.000Z", status: "pending", budget: 49, impressions: 0, clicks: 0 },
  { id: "pc5", title: "Brass & Velvet", subtitle: "Theo Okafor live session", artistId: "a6", image: unsplash(IMG.sax, 1600, 500), ctaLabel: "Watch", href: "/releases/r6", startsAt: "2026-10-24T00:00:00.000Z", endsAt: "2026-11-07T00:00:00.000Z", status: "expired", budget: 99, impressions: 61200, clicks: 3010 },
];

/* ---------------------------- Collaborations ---------------------------- */

export const collaborations: CollaborationRequest[] = [
  { id: "col1", title: "Two Worlds", fromArtistId: "m3", toArtistId: "a1", message: "Loved Midnight in Two Cities  want to build something together for the holiday drop.", status: "released", createdAt: "2026-10-02T10:00:00.000Z", releaseId: "r17", splitSheetId: "ss-r17" },
  { id: "col2", title: "Crown & Concrete", fromArtistId: "m2", toArtistId: "a8", message: "Your pen is crazy. Let's do a Bronx x Brooklyn record.", status: "released", createdAt: "2026-09-12T10:00:00.000Z", releaseId: "r18", splitSheetId: "ss-r18" },
  { id: "col3", title: "Untitled Summer Record", fromArtistId: "a1", toArtistId: "m4", message: "Would love a bilingual hook from you on this one  demo attached.", status: "invited", createdAt: "2026-11-28T10:00:00.000Z" },
  { id: "col4", title: "Velvet Reprise", fromArtistId: "m3", toArtistId: "a6", message: "Need your sax on the reprise. Studio time is booked for next week.", status: "in_review", createdAt: "2026-11-20T10:00:00.000Z", splitSheetId: "ss-col4" },
  { id: "col5", title: "Neon Prayer (Remix)", fromArtistId: "m6", toArtistId: "a1", message: "Remix idea for Neon Prayer  electronic version for my tour set.", status: "accepted", createdAt: "2026-11-15T10:00:00.000Z", splitSheetId: "ss-col5" },
];

export const splitSheets: SplitSheet[] = [
  {
    id: "ss-r17",
    collaborationId: "col1",
    trackTitle: "Two Worlds",
    status: "approved",
    submittedAt: "2026-10-20T10:00:00.000Z",
    approvedAt: "2026-10-28T10:00:00.000Z",
    contributors: [
      { id: "sc1", name: "Velvet Harbor", artistId: "m3", email: "velvet@example.com", role: "Primary Artist", percentage: 45, approved: true, approvedAt: "2026-10-21T10:00:00.000Z" },
      { id: "sc2", name: "Nova Reyes", artistId: "a1", email: "nova@example.com", role: "Featured Artist", percentage: 35, approved: true, approvedAt: "2026-10-22T10:00:00.000Z" },
      { id: "sc3", name: "J. Okoro", email: "producer@example.com", role: "Producer", percentage: 20, approved: true, approvedAt: "2026-10-25T10:00:00.000Z" },
    ],
    history: [
      { at: "2026-10-20T10:00:00.000Z", by: "Velvet Harbor", action: "Submitted split sheet" },
      { at: "2026-10-22T10:00:00.000Z", by: "Nova Reyes", action: "Approved 35% share" },
      { at: "2026-10-25T10:00:00.000Z", by: "J. Okoro", action: "Approved 20% share" },
      { at: "2026-10-28T10:00:00.000Z", by: "Admin", action: "Approved for release" },
    ],
  },
  {
    id: "ss-r18",
    collaborationId: "col2",
    trackTitle: "Crown & Concrete",
    status: "approved",
    submittedAt: "2026-10-01T10:00:00.000Z",
    approvedAt: "2026-10-09T10:00:00.000Z",
    contributors: [
      { id: "sc4", name: "Odyssey King", artistId: "m2", email: "ok@example.com", role: "Primary Artist", percentage: 50, approved: true },
      { id: "sc5", name: "Mars Delgado", artistId: "a8", email: "mars@example.com", role: "Featured Artist", percentage: 25, approved: true },
      { id: "sc6", name: "Kairo Blaze", artistId: "a2", email: "kairo@example.com", role: "Featured Artist", percentage: 15, approved: true },
      { id: "sc7", name: "Metro Lane", email: "metro@example.com", role: "Producer", percentage: 10, approved: true },
    ],
    history: [
      { at: "2026-10-01T10:00:00.000Z", by: "Odyssey King", action: "Submitted split sheet" },
      { at: "2026-10-09T10:00:00.000Z", by: "Admin", action: "Approved for release" },
    ],
  },
  {
    id: "ss-col4",
    collaborationId: "col4",
    trackTitle: "Velvet Reprise",
    status: "pending_approval",
    submittedAt: "2026-11-25T10:00:00.000Z",
    contributors: [
      { id: "sc8", name: "Velvet Harbor", artistId: "m3", email: "velvet@example.com", role: "Primary Artist", percentage: 60, approved: true },
      { id: "sc9", name: "Theo Okafor", artistId: "a6", email: "theo@example.com", role: "Featured Artist", percentage: 30, approved: false },
      { id: "sc10", name: "Rae Lin", email: "rae@example.com", role: "Engineer", percentage: 10, approved: false },
    ],
    history: [{ at: "2026-11-25T10:00:00.000Z", by: "Velvet Harbor", action: "Submitted split sheet" }],
  },
  {
    id: "ss-col5",
    collaborationId: "col5",
    trackTitle: "Neon Prayer (Remix)",
    status: "draft",
    submittedAt: "2026-11-29T10:00:00.000Z",
    contributors: [
      { id: "sc11", name: "Ivy Lennox", artistId: "m6", email: "ivy@example.com", role: "Primary Artist", percentage: 50, approved: false },
      { id: "sc12", name: "Nova Reyes", artistId: "a1", email: "nova@example.com", role: "Songwriter", percentage: 40, approved: false },
    ],
    history: [{ at: "2026-11-29T10:00:00.000Z", by: "Ivy Lennox", action: "Created draft" }],
  },
];

/* -------------------------------- Community -------------------------------- */

export const chatRooms: ChatRoom[] = [
  { id: "room-1", name: "New Drops", topic: "Talk about this week's releases", premiumOnly: false, members: 4210, cover: unsplash(IMG.vinyl, 200, 200) },
  { id: "room-2", name: "Emerging Spotlight", topic: "Share & discover rising artists", premiumOnly: false, members: 2980, cover: unsplash(IMG.mic, 200, 200) },
  { id: "room-3", name: "Upcoming Releases", topic: "Leaks, teasers & countdowns (no piracy)", premiumOnly: false, members: 3650, cover: unsplash(IMG.cassette, 200, 200) },
  { id: "room-4", name: "Producers Lounge", topic: "Beats, mixing & gear talk", premiumOnly: false, members: 1490, cover: unsplash(IMG.studio, 200, 200) },
  { id: "room-5", name: "Premium Listening Party", topic: "Live reactions to major drops", premiumOnly: true, members: 820, cover: unsplash(IMG.lights, 200, 200) },
];

const chatSeed: [room: string, user: string, body: string, mins: number][] = [
  ["room-1", "u2", "Analog Heart by Sable Kim is on repeat  405 Afterglow is unreal 🔥", 42],
  ["room-1", "u9", "The production on Glass Room! Who mixed that??", 38],
  ["room-1", "u3", "Thank y'all for the love on Midnight in Two Cities 🙏 new tape in two weeks", 31],
  ["room-1", "u1", "Two Worlds with Velvet Harbor is the collab of the year honestly", 22],
  ["room-1", "u7", "Southside Static out now. Pressure is my favorite one on there", 10],
  ["room-1", "u2", "@Kairo that Screwed Up Sunday beat is crazy", 4],
  ["room-2", "u9", "Drop your favorite emerging artist this month 👇", 60],
  ["room-2", "u1", "Lumi Asante, no question. Rooftop Season is perfect", 55],
  ["room-3", "u4", "Holiday collab announcement coming Friday 👀", 120],
];

export const chatMessages: ChatMessage[] = chatSeed.map(([roomId, userId, body, mins], i) => {
  const u = users.find((x) => x.id === userId)!;
  return {
    id: `msg-${i + 1}`,
    roomId,
    userId,
    userName: u.name,
    userAvatar: u.avatar,
    userRole: u.role,
    body,
    createdAt: new Date(Date.UTC(2026, 11, 4, 12, 0) - mins * 60_000).toISOString(),
  };
});

export const notifications: Notification[] = [
  { id: "n1", title: "New release", body: "Sable Kim dropped Analog Heart", href: "/releases/r7", read: false, createdAt: "2026-12-03T18:00:00.000Z", kind: "release" },
  { id: "n2", title: "Collab invite", body: "Ivy Lennox invited you to Neon Prayer (Remix)", href: "/studio/collaborations", read: false, createdAt: "2026-12-02T10:00:00.000Z", kind: "collab" },
  { id: "n3", title: "Payment received", body: "Your Premium renewal was successful", href: "/account", read: true, createdAt: "2026-11-14T10:00:00.000Z", kind: "payment" },
  { id: "n4", title: "Community", body: "3 new replies in New Drops", href: "/community", read: true, createdAt: "2026-11-30T10:00:00.000Z", kind: "community" },
];

/* --------------------------------- Library --------------------------------- */

export const playlists: Playlist[] = [
  { id: "pl1", name: "Late Night Drive", ownerId: "u2", cover: unsplash(IMG.blueStage, 400, 400), trackIds: ["r1-t1", "r7-t3", "r6-t1", "r13-t2", "r17-t1"], createdAt: "2026-08-01T10:00:00.000Z" },
  { id: "pl2", name: "Gym Rotation", ownerId: "u2", cover: unsplash(IMG.redStage, 400, 400), trackIds: ["r2-t3", "r4-t1", "r8-t1", "r12-t2", "r18-t1"], createdAt: "2026-09-12T10:00:00.000Z" },
  { id: "pl3", name: "Sunday Soul", ownerId: "u2", cover: unsplash(IMG.sax, 400, 400), trackIds: ["r6-t2", "r9-t1", "r9-t3", "r13-t4"], createdAt: "2026-10-05T10:00:00.000Z" },
];

export const likedTrackIds = ["r1-t2", "r3-t1", "r7-t1", "r6-t3", "r17-t1", "r11-t2", "r5-t1"];

export const history: ListeningHistoryItem[] = ["r7-t3", "r1-t1", "r17-t1", "r3-t4", "r2-t1", "r11-t1", "r6-t2", "r5-t2"].map((trackId, i) => ({
  trackId,
  playedAt: new Date(Date.UTC(2026, 11, 4, 11, 0) - i * 47 * 60_000).toISOString(),
}));

/* ------------------------------- Moderation ------------------------------- */

export const reports: ContentReport[] = [
  { id: "rep1", kind: "copyright", targetType: "track", targetId: "r4-t2", targetLabel: "Beale Street Ghost  Dex Monroe", reporter: "rights@labelco.example", reason: "Uncleared sample from a 1994 recording.", status: "open", createdAt: "2026-12-01T10:00:00.000Z" },
  { id: "rep2", kind: "message", targetType: "message", targetId: "msg-x1", targetLabel: "Message in New Drops", reporter: "Priya Shah", reason: "Spam links to piracy site.", status: "reviewing", createdAt: "2026-12-02T10:00:00.000Z" },
  { id: "rep3", kind: "inappropriate", targetType: "release", targetId: "r8", targetLabel: "Concrete Diaries  artwork", reporter: "Jordan Ellis", reason: "Artwork may violate content guidelines.", status: "open", createdAt: "2026-12-03T10:00:00.000Z" },
  { id: "rep4", kind: "copyright", targetType: "release", targetId: "r10", targetLabel: "Cassette Weather  Juniper Vale", reporter: "publisher@example.com", reason: "Composition credited to another writer.", status: "resolved", createdAt: "2026-11-18T10:00:00.000Z" },
  { id: "rep5", kind: "spam", targetType: "artist", targetId: "a8", targetLabel: "Mars Delgado  profile", reporter: "Casey Turner", reason: "Impersonation claim.", status: "dismissed", createdAt: "2026-11-10T10:00:00.000Z" },
];

/** Releases waiting for admin approval */
export const pendingSubmissions: Release[] = [
  { id: "sub1", title: "Neon Prayer (Deluxe)", type: "mixtape", section: "emerging", artistId: "a1", artwork: unsplash(IMG.colorVinyl, 600, 600), description: "Deluxe edition with 3 bonus tracks.", genre: "R&B", releasedAt: "2026-12-06T12:00:00.000Z", trackIds: ["r1-t2"], plays: 0, likes: 0, status: "pending" },
  { id: "sub2", title: "Memphis Mornings", type: "mixtape", section: "emerging", artistId: "a4", artwork: unsplash(IMG.orangeTape, 600, 600), description: "Eight new records from the basement.", genre: "Trap", releasedAt: "2026-12-08T12:00:00.000Z", trackIds: ["r4-t1"], plays: 0, likes: 0, status: "pending" },
  { id: "sub3", title: "Velvet Reprise", type: "collab", section: "collab", artistId: "m3", featuredArtistIds: ["a6"], artwork: unsplash(IMG.piano, 600, 600), description: "Collab with Theo Okafor  split sheet pending.", genre: "Neo-Soul", releasedAt: "2026-12-15T12:00:00.000Z", trackIds: ["r6-t1"], plays: 0, likes: 0, status: "pending", splitSheetId: "ss-col4" },
  { id: "sub4", title: "Bronx Winter", type: "mixtape", section: "emerging", artistId: "a8", artwork: unsplash(IMG.spotMic, 600, 600), description: "Cold, dark and honest.", genre: "Drill", releasedAt: "2026-12-10T12:00:00.000Z", trackIds: ["r8-t1"], plays: 0, likes: 0, status: "pending" },
];

/* --------------------------------- Finance --------------------------------- */

export const revenueRecords: RevenueRecord[] = [
  { id: "rev1", source: "subscription", description: "Premium subscriptions", amount: 91108, period: "2026-11" },
  { id: "rev2", source: "subscription", description: "Premium annual subscriptions", amount: 19305, period: "2026-11" },
  { id: "rev3", source: "promotion", description: "Paid promotional placements", amount: 4820, period: "2026-11" },
  { id: "rev4", source: "collaboration", description: "Two Worlds  eligible revenue", amount: 6400, period: "2026-11", releaseId: "r17" },
  { id: "rev5", source: "collaboration", description: "Crown & Concrete  eligible revenue", amount: 8200, period: "2026-11", releaseId: "r18" },
];

export const contributorEarnings: ContributorEarning[] = [
  ...splitSheets[0].contributors.map((c, i) => ({ id: `ce-a${i}`, contributorName: c.name, artistId: c.artistId, releaseTitle: "Two Worlds", role: c.role, percentage: c.percentage, grossRevenue: 6400, amount: (6400 * c.percentage) / 100, status: (i === 2 ? "pending" : "paid") as ContributorEarning["status"], period: "2026-11" })),
  ...splitSheets[1].contributors.map((c, i) => ({ id: `ce-b${i}`, contributorName: c.name, artistId: c.artistId, releaseTitle: "Crown & Concrete", role: c.role, percentage: c.percentage, grossRevenue: 8200, amount: (8200 * c.percentage) / 100, status: (i === 0 ? "paid" : "processing") as ContributorEarning["status"], period: "2026-11" })),
];

/* -------------------------------- Analytics -------------------------------- */

const days = ["Nov 05", "Nov 08", "Nov 11", "Nov 14", "Nov 17", "Nov 20", "Nov 23", "Nov 26", "Nov 29", "Dec 02"];

export const artistAnalytics: ArtistAnalytics = {
  totalPlays: 184_220,
  playsChange: 18.4,
  followers: 18_400,
  followersChange: 6.2,
  likes: 9_310,
  saves: 4_102,
  eligibleEarnings: 2240,
  playsSeries: days.map((label, i) => ({ label, value: 9000 + Math.round(Math.sin(i / 1.6) * 2600 + i * 900) })),
  topTracks: tracks
    .filter((t) => t.releaseId === "r1" || t.releaseId === "r9")
    .map((t) => ({ trackId: t.id, title: t.title, plays: t.plays, likes: Math.round(t.plays / 14) }))
    .sort((a, b) => b.plays - a.plays),
};

export const adminOverview: AdminOverview = {
  totalUsers: 59_670,
  premiumSubscribers: 11_460,
  emergingArtists: 1_284,
  majorArtists: 42,
  pendingSubmissions: pendingSubmissions.length,
  pendingVerifications: 7,
  openReports: reports.filter((r) => r.status === "open").length,
  monthlyRevenue: 129_833,
  revenueSeries: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((label, i) => ({ label, value: 62000 + i * 12000 + (i % 2) * 5400 })),
  signupsSeries: days.map((label, i) => ({ label, value: 420 + Math.round(Math.cos(i / 2) * 120 + i * 35) })),
};
