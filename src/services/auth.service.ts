import { api, mock, tokenStore, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type { AuthSession, Role, User } from "@/types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  accountType: "listener" | "emerging_artist" | "major_artist";
  artistName?: string;
}

/** Demo accounts for mock mode  one per role so every area can be previewed. */
export const DEMO_ACCOUNTS: { role: Role; label: string; email: string }[] = [
  { role: "listener", label: "Listener", email: "jordan@example.com" },
  { role: "premium", label: "Premium subscriber", email: "priya@example.com" },
  { role: "emerging_artist", label: "Emerging artist", email: "nova@example.com" },
  { role: "major_artist", label: "Major artist", email: "velvet@example.com" },
  { role: "admin", label: "Administrator", email: "admin@example.com" },
  { role: "finance", label: "Finance", email: "finance@example.com" },
];

export const authService = {
  async login(email: string, password: string): Promise<AuthSession> {
    const session = USE_MOCK
      ? await mock<AuthSession>({
          user: db.users.find((u) => u.email === email.toLowerCase()) ?? db.users[0],
          accessToken: "mock-token",
        })
      : await api.post<AuthSession>("/auth/login", { email, password }, { token: null });
    tokenStore.set(session.accessToken);
    return session;
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    const session = USE_MOCK
      ? await mock<AuthSession>({
          user: {
            id: "u-new",
            name: payload.artistName || payload.name,
            email: payload.email,
            avatar: db.users[0].avatar,
            role: payload.accountType,
            artistId: payload.accountType === "listener" ? undefined : "a1",
            isPremium: false,
            status: "active",
            joinedAt: new Date().toISOString(),
          },
          accessToken: "mock-token",
        })
      : await api.post<AuthSession>("/auth/register", payload, { token: null });
    tokenStore.set(session.accessToken);
    return session;
  },

  me(): Promise<User> {
    if (!USE_MOCK) return api.get("/auth/me");
    return mock(db.users[1]);
  },

  async logout(): Promise<void> {
    if (!USE_MOCK) await api.post("/auth/logout").catch(() => undefined);
    tokenStore.clear();
  },

  forgotPassword(email: string): Promise<void> {
    if (!USE_MOCK) return api.post("/auth/forgot-password", { email }, { token: null });
    return mock(undefined);
  },
};
