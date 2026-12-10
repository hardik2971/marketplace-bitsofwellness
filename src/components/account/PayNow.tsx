"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, Lock } from "lucide-react";
import { inr } from "@/lib/site";

/** Opens the Razorpay page for an unpaid order. */
export function PayNow({ orderId, total, className = "" }: { orderId: string; total: number; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/pay`, { method: "POST" });
      const json = (await res.json()) as { ok: boolean; payUrl?: string; error?: string };
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent("/account")}`);
        return;
      }
      // Already paid in another tab: show the order as it is now.
      if (res.status === 409) {
        window.location.reload();
        return;
      }
      if (!json.ok || !json.payUrl) throw new Error(json.error);
      window.location.assign(json.payUrl);
    } catch (e) {
      setError((e instanceof Error && e.message) || "We couldn't open the payment page. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <button type="button" onClick={pay} disabled={busy} className="btn-primary disabled:opacity-70">
        {busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Lock aria-hidden="true" className="size-4" />}
        {busy ? "Opening payment…" : `Pay ${inr(total)} now`}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
