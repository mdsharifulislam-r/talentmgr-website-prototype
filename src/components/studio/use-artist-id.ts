"use client";

import { useAuth } from "@/contexts/auth-context";

/** The signed-in artist's profile id (falls back to the demo artist in mock mode). */
export function useArtistId() {
  const { user } = useAuth();
  return user?.artistId ?? "a1";
}

export function useIsMajor() {
  const { user } = useAuth();
  return user?.role === "major_artist";
}
