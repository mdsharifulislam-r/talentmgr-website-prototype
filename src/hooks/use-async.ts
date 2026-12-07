"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

interface AsyncState<T> {
  /** Which request the data/error belongs to */
  key: string | null;
  data: T | undefined;
  error: Error | null;
}

/**
 * Minimal data-fetching hook for client components.
 * Re-runs when `deps` change. Swap for TanStack Query / SWR later without
 * touching the services.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });

  const [nonce, setNonce] = useState(0);
  const requestKey = `${JSON.stringify(deps)}#${nonce}`;
  const [state, setState] = useState<AsyncState<T>>({ key: null, data: undefined, error: null });

  useEffect(() => {
    let active = true;
    fnRef.current().then(
      (data) => active && setState({ key: requestKey, data, error: null }),
      (error: Error) => active && setState((s) => ({ key: requestKey, data: s.data, error })),
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const setData = useCallback((next: T | undefined | ((prev: T | undefined) => T | undefined)) => {
    setState((s) => ({ ...s, data: typeof next === "function" ? (next as (p: T | undefined) => T | undefined)(s.data) : next }));
  }, []);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { data: state.data, error: state.error, loading: state.key !== requestKey, reload, setData };
}
