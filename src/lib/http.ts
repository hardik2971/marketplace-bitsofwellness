import "server-only";
import { NextResponse } from "next/server";
import type { AdminResult } from "./admin-api";

export const readJson = async (req: Request) => {
  try {
    const b: unknown = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

export const fail = (status: number, error: string, errors?: Record<string, string>) =>
  NextResponse.json({ ok: false, error, ...(errors ? { errors } : {}) }, { status });

export const badJson = () => fail(400, "Invalid request.");
export const adminError = (r: Extract<AdminResult<unknown>, { ok: false }>) => fail(r.status, r.error);

/** This site's address as the visitor sees it, for Razorpay to return to. */
export function originOf(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() ?? new URL(req.url).protocol.replace(":", "");
  return host ? `${proto}://${host}` : new URL(req.url).origin;
}
