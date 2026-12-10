import { NextResponse } from "next/server";
import { admin } from "@/lib/admin-api";
import { sessionToken } from "@/lib/auth";
import { adminError, fail, originOf } from "@/lib/http";

/** Opens the Razorpay page for an order that isn't paid yet. */
export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]/pay">) {
  const token = await sessionToken();
  if (!token) return fail(401, "Please log in.");
  const { id } = await ctx.params;
  const r = await admin<{ payUrl: string }>(`/market/orders/${encodeURIComponent(id)}/pay`, {
    method: "POST",
    token,
    body: { origin: originOf(req) },
  });
  return r.ok ? NextResponse.json({ ok: true, payUrl: r.data.payUrl }) : adminError(r);
}
