import "server-only";

/**
 * The admin panel holds everything: products, plans, customers, orders, payments and messages.
 * This site keeps no data of its own. Needs ADMIN_API_URL and ADMIN_APP_KEY (the admin's APP_API_KEY).
 */
const base = () => (process.env.ADMIN_API_URL ?? "").trim().replace(/\/$/, "");
const key = () => (process.env.ADMIN_APP_KEY ?? "").trim();

export const adminConfigured = () => Boolean(base() && key());

export const adminHeaders = () => ({ "x-app-key": key() });
export const adminUrl = (path: string) => `${base()}/api/v1${path}`;

export type AdminResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

const UNAVAILABLE = "We can't reach our servers right now. Please try again in a few minutes.";

/** One uncached call for a visitor's own data (account, orders, messages). Never throws. */
export async function admin<T>(path: string, init: { method?: "GET" | "POST"; body?: unknown; token?: string } = {}): Promise<AdminResult<T>> {
  if (!adminConfigured()) {
    console.error("[admin] ADMIN_API_URL or ADMIN_APP_KEY is missing");
    return { ok: false, status: 503, error: UNAVAILABLE };
  }
  try {
    const res = await fetch(adminUrl(path), {
      method: init.method ?? "GET",
      headers: {
        ...adminHeaders(),
        ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(init.token ? { "x-market-token": init.token } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (res.ok) return { ok: true, status: res.status, data };
    if (res.status >= 500) console.error("[admin]", path, res.status, data.error);
    return { ok: false, status: res.status, error: res.status >= 500 ? UNAVAILABLE : data.error || "Something went wrong. Please try again." };
  } catch (e) {
    console.error("[admin]", path, (e as Error).name);
    return { ok: false, status: 503, error: UNAVAILABLE };
  }
}
