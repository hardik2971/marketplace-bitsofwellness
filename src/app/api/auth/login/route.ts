import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { startSession, type Session } from "@/lib/auth";
import { adminError, badJson, fail, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return badJson();
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  if (!email || !password) return fail(422, "Enter your email and password.");

  const r = await admin<Session>("/market/auth/login", { method: "POST", body: { email, password, remember: b.remember === true } });
  if (!r.ok) return adminError(r);
  await startSession(r.data);
  return NextResponse.json({ ok: true, user: r.data.user });
}
