// Thin fetch wrapper the frontend uses for every call to the backend.
//
// - Server-side (Server Components): calls BACKEND_URL directly. Pass
//   `cookie` when the route needs the visitor's session (currently just the
//   admin routes) — server-to-server fetches don't carry the browser's
//   cookie jar automatically, so it must be forwarded explicitly from
//   `headers().get("cookie")`.
// - Client-side ("use client" components): calls a relative `/api/...`
//   path, which next.config.ts's rewrites() proxies to the backend. This
//   keeps the browser talking to a single origin, so cookies set by the
//   backend just work with no CORS configuration.

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message?: string) {
    super(message ?? `API error ${status}`);
    this.status = status;
  }
}

async function apiFetch(path: string, cookie?: string): Promise<Response> {
  const isServer = typeof window === "undefined";
  const url = isServer ? `${BACKEND_URL}${path}` : path;
  const headers = new Headers();
  if (isServer && cookie) headers.set("cookie", cookie);
  return fetch(url, { headers, cache: "no-store" });
}

export async function apiGet<T>(path: string, cookie?: string): Promise<T> {
  const res = await apiFetch(path, cookie);
  if (!res.ok) {
    let message: string | undefined;
    try {
      message = (await res.json())?.error;
    } catch {
      // response wasn't JSON — fall through with the generic message
    }
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}
