"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { authService, type RegisterPayload } from "@/services";
import { tokenStore } from "@/lib/api/client";
import type { Role, User } from "@/types";

const USER_KEY = "uc_user";

interface AuthValue {
  user: User | null;
  ready: boolean;
  isPremium: boolean;
  isArtist: boolean;
  isAdmin: boolean;
  login(email: string, password: string): Promise<User>;
  register(p: RegisterPayload): Promise<User>;
  logout(): Promise<void>;
  /** Local update after e.g. a successful checkout */
  updateUser(patch: Partial<User>): void;
  hasRole(...roles: Role[]): boolean;
}

const AuthContext = createContext<AuthValue | null>(null);

/* Session persisted in localStorage, exposed as an external store so the
   server render (signed out) and client hydration stay consistent. */
const listeners = new Set<() => void>();
const sessionStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => e.key === USER_KEY && cb(); // sync across tabs
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  },
  /** Raw JSON string  strings compare by value, so snapshots stay stable. */
  getSnapshot: () => (tokenStore.get() ? window.localStorage.getItem(USER_KEY) : null),
  getServerSnapshot: () => null,
  write(u: User | null) {
    if (u) window.localStorage.setItem(USER_KEY, JSON.stringify(u));
    else window.localStorage.removeItem(USER_KEY);
    listeners.forEach((l) => l());
  },
};
const noopSubscribe = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // With a real backend, validate the stored token via authService.me() on load.
  const raw = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot, sessionStore.getServerSnapshot);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const user = useMemo<User | null>(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }, [raw]);

  const persist = useCallback((u: User | null) => sessionStore.write(u), []);

  const value = useMemo<AuthValue>(() => {
    const role = user?.role;
    return {
      user,
      ready,
      isPremium: !!user?.isPremium,
      isArtist: role === "emerging_artist" || role === "major_artist",
      isAdmin: role === "admin" || role === "finance",
      async login(email, password) {
        const s = await authService.login(email, password);
        persist(s.user);
        return s.user;
      },
      async register(p) {
        const s = await authService.register(p);
        persist(s.user);
        return s.user;
      },
      async logout() {
        await authService.logout();
        persist(null);
      },
      updateUser(patch) {
        if (user) persist({ ...user, ...patch });
      },
      hasRole: (...roles) => !!role && roles.includes(role),
    };
  }, [user, ready, persist]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
