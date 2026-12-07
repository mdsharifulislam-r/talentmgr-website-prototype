/**
 * Thin fetch wrapper for the Express REST API.
 *
 *  - Base URL comes from NEXT_PUBLIC_API_URL
 *  - Adds the bearer token stored by the auth provider (browser only)
 *  - Serialises JSON bodies and passes FormData through untouched (uploads)
 *  - Throws ApiError with the server's message on non-2xx responses
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK ?? "true") !== "false";

const TOKEN_KEY = "uc_access_token";

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(token: string) {
    if (typeof window !== "undefined") window.localStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    if (typeof window !== "undefined") window.localStorage.removeItem(TOKEN_KEY);
  },
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Query;
  /** Override the token (e.g. one read from cookies on the server) */
  token?: string | null;
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(path.replace(/^\//, ""), API_URL.endsWith("/") ? API_URL : API_URL + "/");
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { body, query, token, headers, ...init } = opts;
  const authToken = token === undefined ? tokenStore.get() : token;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(buildUrl(path, query), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(isForm || body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (payload && (payload.message || payload.error)) || res.statusText || "Request failed";
    throw new ApiError(message, res.status, payload);
  }
  // Unwraps `{ success, message, data }` envelopes; keeps paginated `{ data, total, ... }` intact.
  const isEnvelope = payload && typeof payload === "object" && "data" in payload && !("total" in payload);
  return (isEnvelope ? payload.data : payload) as T;
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "PUT", body }),
  delete: <T>(path: string, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "DELETE" }),
};

/** Simulated latency for mock responses so loading states are visible. */
export function mock<T>(value: T, ms = 250): Promise<T> {
  // Return a structured clone so callers can't mutate the mock store by accident.
  const copy = typeof structuredClone === "function" ? structuredClone(value) : value;
  if (typeof window === "undefined") return Promise.resolve(copy);
  return new Promise((r) => setTimeout(() => r(copy), ms));
}
