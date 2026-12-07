"use client";

import { useCallback } from "react";
import { catalogService } from "@/services";
import { useAsync } from "./use-async";

/** Resolves artist ids to display names via the catalog API. */
export function useArtistName(fallback = "") {
  const { data } = useAsync(() => catalogService.getArtists(), []);
  return useCallback((id: string) => data?.find((a) => a.id === id)?.name ?? fallback, [data, fallback]);
}
