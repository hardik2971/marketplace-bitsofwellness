import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { sessionToken } from "@/lib/auth";
import { adminError, badJson, fail, originOf, readJson } from "@/lib/http";
import { MAX_QTY } from "@/lib/pricing";
import { deliveryErrors, mobileOf } from "@/lib/validation";

/** Places an order in the admin, which works out the price itself and opens a Razorpay payment. */
export async function POST(req: Request) {
  const token = await sessionToken();
  if (!token) return fail(401, "Please log in to place an order.");
  const b = await readJson(req);
  if (!b) return badJson();

  const items = (Array.isArray(b.items) ? b.items.slice(0, 30) : []).flatMap((it: unknown) => {
    const { productId, qty } = (it ?? {}) as Record<string, unknown>;
    return Number.isInteger(productId) && Number.isInteger(qty) && (qty as number) >= 1 && (qty as number) <= MAX_QTY ? [{ productId, qty }] : [];
  });
  if (!items.length) return fail(422, "Your cart is empty.");

  const d = (b.delivery ?? {}) as Record<string, unknown>;
  const s = (k: string, max = 120) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");
  const delivery = {
    fullName: s("fullName", 100),
    email: s("email").toLowerCase(),
    phone: mobileOf(s("phone", 20)),
    address: s("address", 200),
    city: s("city", 60),
    state: s("state", 60),
    pinCode: s("pinCode", 10),
  };
  const errors = deliveryErrors(delivery, b.acceptTerms === true);
  if (Object.keys(errors).length) return fail(422, "Please fix the highlighted fields.", errors);

  // The total on the customer's screen goes along, so the admin can refuse if a price has changed since.
  const r = await admin<{ orderId: string; payUrl: string | null }>("/market/orders", {
    method: "POST",
    token,
    body: { items, delivery, total: b.total, origin: originOf(req) },
  });
  return r.ok ? NextResponse.json({ ok: true, orderId: r.data.orderId, payUrl: r.data.payUrl }) : adminError(r);
}
