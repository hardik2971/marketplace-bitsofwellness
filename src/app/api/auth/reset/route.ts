import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { adminError, badJson, fail, readJson } from "@/lib/http";
import { passwordIssues } from "@/lib/validation";

export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return badJson();
  const token = typeof b.token === "string" ? b.token : "";
  const password = typeof b.password === "string" ? b.password : "";
  const issues = passwordIssues(password);
  if (issues.length) return fail(422, `Password needs ${issues.join(", ")}.`);
  const r = await admin("/market/auth/reset", { method: "POST", body: { token, password } });
  return r.ok ? NextResponse.json({ ok: true }) : adminError(r);
}
