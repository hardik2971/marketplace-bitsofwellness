import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { sessionToken } from "@/lib/auth";
import { adminError, badJson, fail, originOf, readJson } from "@/lib/http";
import { countries, EMAIL_RE, GSTIN_RE, PHONE_RE, POSTAL_RE } from "@/lib/validation";

/** Places an order in the admin, which works out the price itself and opens a Razorpay payment. */
export async function POST(req: Request) {
  const token = await sessionToken();
  if (!token) return fail(401, "Please log in to place an order.");
  const b = await readJson(req);
  if (!b) return badJson();

  const items = (Array.isArray(b.items) ? b.items.slice(0, 20) : []).flatMap((it: unknown) => {
    const { slug, license, plan } = (it ?? {}) as Record<string, unknown>;
    return typeof slug === "string" && typeof plan === "string" && (license === "regular" || license === "extended")
      ? [{ slug, license: license as "regular" | "extended", plan }]
      : [];
  });
  if (!items.length) return fail(422, "Your cart is empty.");

  const bill = (b.billing ?? {}) as Record<string, unknown>;
  const s = (k: string, max = 120) => (typeof bill[k] === "string" ? (bill[k] as string).trim().slice(0, max) : "");
  const billing = {
    fullName: s("fullName", 100),
    email: s("email").toLowerCase(),
    phone: s("phone", 20).replace(/[\s-]/g, ""),
    company: s("company", 100),
    gstin: s("gstin", 15).toUpperCase(),
    address: s("address", 200),
    city: s("city", 60),
    state: s("state", 60),
    postalCode: s("postalCode", 10),
    country: s("country", 60),
  };

  const errors: Record<string, string> = {};
  if (billing.fullName.length < 2) errors.fullName = "Enter your full name.";
  if (!EMAIL_RE.test(billing.email)) errors.email = "Enter a valid email.";
  if (!PHONE_RE.test(billing.phone)) errors.phone = "Enter a valid phone number.";
  if (billing.gstin && !GSTIN_RE.test(billing.gstin)) errors.gstin = "Enter a valid 15-character GSTIN.";
  if (billing.address.length < 5) errors.address = "Enter your street address.";
  if (billing.city.length < 2) errors.city = "Enter your city.";
  if (billing.state.length < 2) errors.state = "Enter your state.";
  if (!POSTAL_RE.test(billing.postalCode)) errors.postalCode = "Enter a valid PIN / postal code.";
  if (!countries.includes(billing.country)) errors.country = "Choose your country.";
  if (b.acceptTerms !== true) errors.acceptTerms = "Please accept the license terms.";
  if (Object.keys(errors).length) return fail(422, "Please fix the highlighted fields.", errors);

  // The total on the customer's screen goes along, so the admin can refuse if a price has changed since.
  const r = await admin<{ orderId: string; payUrl: string | null }>("/market/orders", {
    method: "POST",
    token,
    body: { items, billing, total: b.total, origin: originOf(req) },
  });
  return r.ok ? NextResponse.json({ ok: true, orderId: r.data.orderId, payUrl: r.data.payUrl }) : adminError(r);
}
