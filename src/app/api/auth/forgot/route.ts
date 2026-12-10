import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { adminError, badJson, fail, readJson } from "@/lib/http";
import { EMAIL_RE } from "@/lib/validation";

/** Asks the admin to email a link for setting a new password. */
export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return badJson();
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email)) return fail(422, "Enter a valid email address.");
  const r = await admin("/market/auth/forgot", { method: "POST", body: { email } });
  return r.ok ? NextResponse.json({ ok: true }) : adminError(r);
}
