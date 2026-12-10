import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { startSession, type Session } from "@/lib/auth";
import { adminError, badJson, fail, readJson } from "@/lib/http";
import { countries, countryCodes, EMAIL_RE, passwordIssues, PHONE_RE } from "@/lib/validation";

export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return badJson();
  const s = (k: string, max = 100) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");

  const firstName = s("firstName", 50);
  const lastName = s("lastName", 50);
  const email = s("email", 120).toLowerCase();
  const countryCode = s("countryCode", 6);
  const phone = s("phone", 20).replace(/[\s-]/g, "");
  const company = s("company", 100);
  const country = s("country", 60);
  const password = typeof b.password === "string" ? b.password : "";
  const confirmPassword = typeof b.confirmPassword === "string" ? b.confirmPassword : "";

  const errors: Record<string, string> = {};
  if (firstName.length < 2) errors.firstName = "Enter your first name.";
  if (lastName.length < 1) errors.lastName = "Enter your last name.";
  if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (!countryCodes.some((c) => c.code === countryCode)) errors.countryCode = "Choose a country code.";
  if (!PHONE_RE.test(phone)) errors.phone = "Enter a valid phone number (6–15 digits).";
  if (!countries.includes(country)) errors.country = "Choose your country.";
  const pwIssues = passwordIssues(password);
  if (pwIssues.length) errors.password = `Password needs ${pwIssues.join(", ")}.`;
  if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
  if (b.acceptTerms !== true) errors.acceptTerms = "You must accept the terms to continue.";

  if (Object.keys(errors).length) {
    return fail(422, "Please fix the highlighted fields.", errors);
  }

  const r = await admin<Session>("/market/auth/register", {
    method: "POST",
    body: { firstName, lastName, email, countryCode, phone, company, country, newsletter: b.newsletter === true, password },
  });
  if (!r.ok) return r.status === 409 ? fail(409, r.error, { email: "This email is already registered. Please log in." }) : adminError(r);
  await startSession(r.data);
  return NextResponse.json({ ok: true, user: r.data.user });
}
