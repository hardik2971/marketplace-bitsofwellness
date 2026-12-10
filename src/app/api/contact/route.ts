import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { adminError, badJson, fail, readJson } from "@/lib/http";
import { EMAIL_RE } from "@/lib/validation";

/** Sends the message to the admin, under Website → Contact Messages. */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return badJson();
  const str = (k: string, max = 200) => (typeof body[k] === "string" ? (body[k] as string).trim().slice(0, max) : "");
  const inquiry = str("inquiry", 100);
  const name = str("name", 100);
  const email = str("email", 190);
  const digits = str("phone", 20).replace(/\D/g, "").slice(0, 15);
  if (!inquiry || name.length < 2 || !EMAIL_RE.test(email) || digits.length < 6) {
    return fail(422, "Please fill in all required fields correctly.");
  }
  const code = /^\+\d{1,4}$/.test(str("country")) ? str("country") : "";
  const message = str("message", 2900);
  const r = await admin("/contact", {
    method: "POST",
    body: {
      name,
      email,
      phone: `${code} ${digits}`.trim(),
      subject: inquiry,
      message: message.length >= 5 ? message : `${inquiry}${message ? `: ${message}` : " (no details given)"}`,
      source: "MARKETPLACE",
    },
  });
  return r.ok ? NextResponse.json({ ok: true }) : adminError(r);
}
