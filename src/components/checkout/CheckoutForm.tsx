"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, Lock, ShoppingCart } from "lucide-react";
import { Field, fieldClass } from "@/components/forms/Field";
import { useStore } from "@/components/store/StoreProvider";
import { OrderSummary } from "./OrderSummary";
import { useCartLines } from "./CartView";
import type { Shop } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { deliveryErrors, indianStates, type DeliveryDetails } from "@/lib/validation";

const empty: DeliveryDetails = { fullName: "", email: "", phone: "", address: "", city: "", state: "", pinCode: "" };

export function CheckoutForm({ shop }: { shop: Shop }) {
  const router = useRouter();
  const { ready, clearCart } = useStore();
  const { lines, subtotal, delivery, total } = useCartLines(shop);
  const [b, setB] = useState<DeliveryDetails>(empty);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  // Pre-fill the name and contact details from the signed-in account.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ user }) => {
        if (cancelled) return;
        if (!user) {
          router.replace("/login?next=%2Fcheckout");
          return;
        }
        setB((prev) => ({
          ...prev,
          fullName: prev.fullName || `${user.firstName} ${user.lastName}`.trim(),
          email: prev.email || user.email,
          phone: prev.phone || user.phone,
        }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [router]);

  const set = (k: keyof DeliveryDetails, v: string) => {
    setB((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
    if (formError) setFormError("");
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = deliveryErrors(b, terms);
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) {
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map(({ product, qty }) => ({ productId: product.id, qty })),
          total,
          delivery: b,
          acceptTerms: terms,
        }),
      });
      const json = (await res.json()) as { ok: boolean; orderId?: string; payUrl?: string | null; error?: string; errors?: Record<string, string> };
      if (res.status === 401) {
        router.replace("/login?next=%2Fcheckout");
        return;
      }
      if (!res.ok || !json.ok || !json.orderId) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || "Could not place your order. Please try again.");
      }
      setPlaced(true);
      clearCart();
      // Razorpay's own page takes the payment and then returns to /order-success. If it couldn't be
      // opened, the order is saved and that page has a Pay now button.
      if (json.payUrl) window.location.assign(json.payUrl);
      else router.push(`/order-success?id=${encodeURIComponent(json.orderId)}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-20 text-body">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> Order placed. Opening the payment page…
      </p>
    );
  }

  if (ready && !lines.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <ShoppingCart aria-hidden="true" className="mx-auto size-12 text-brand-600" strokeWidth={1.5} />
        <p className="mt-4 text-xl font-semibold text-ink">Nothing to check out</p>
        <p className="mt-2 text-body">Your cart is empty.</p>
        <Link href="/products" className="btn-primary mt-6">
          Browse Products <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start">
      <div className="space-y-6">
        <section aria-labelledby="delivery-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="delivery-title" className="text-lg font-semibold text-ink">
            Delivery Details
          </h2>
          <p className="mt-1 text-sm text-body">We deliver within India only.</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Full Name" required error={errors.fullName}>
              {(a) => <input {...a} autoComplete="name" value={b.fullName} onChange={(e) => set("fullName", e.target.value)} className={fieldClass(errors.fullName)} />}
            </Field>
            <Field label="Email" required error={errors.email}>
              {(a) => <input {...a} type="email" autoComplete="email" value={b.email} onChange={(e) => set("email", e.target.value)} className={fieldClass(errors.email)} />}
            </Field>
            <Field label="Mobile Number" required error={errors.phone}>
              {(a) => <input {...a} type="tel" inputMode="tel" autoComplete="tel" value={b.phone} onChange={(e) => set("phone", e.target.value)} className={fieldClass(errors.phone)} />}
            </Field>
            <Field label="Street Address" required error={errors.address} className="sm:col-span-2">
              {(a) => (
                <input {...a} autoComplete="street-address" value={b.address} onChange={(e) => set("address", e.target.value)} placeholder="House / flat no., street, area, landmark" className={fieldClass(errors.address)} />
              )}
            </Field>
            <Field label="City" required error={errors.city}>
              {(a) => <input {...a} autoComplete="address-level2" value={b.city} onChange={(e) => set("city", e.target.value)} className={fieldClass(errors.city)} />}
            </Field>
            <Field label="State" required error={errors.state}>
              {(a) => (
                <select {...a} autoComplete="address-level1" value={b.state} onChange={(e) => set("state", e.target.value)} className={fieldClass(errors.state)}>
                  <option value="">Select state</option>
                  {indianStates.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="PIN Code" required error={errors.pinCode}>
              {(a) => (
                <input {...a} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={b.pinCode} onChange={(e) => set("pinCode", e.target.value)} className={fieldClass(errors.pinCode)} />
              )}
            </Field>
          </div>
        </section>

        <section aria-labelledby="payment-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="payment-title" className="text-lg font-semibold text-ink">
            Payment
          </h2>
          <p className="mt-3 text-[15px] leading-6 text-body">
            The next step opens Razorpay&apos;s secure page, where you can pay by UPI, card, net banking or wallet. You&apos;ll come back
            here once you&apos;ve paid.
          </p>
          <p className="mt-3 flex items-start gap-2 text-sm text-body">
            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
            We never see or store your card or bank details.
          </p>
        </section>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24">
        <section aria-labelledby="items-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="items-title" className="text-lg font-semibold text-ink">
            Your Items
          </h2>
          <ul className="mt-4 space-y-3">
            {lines.map(({ product, qty, total: lineTotal }) => (
              <li key={product.id} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 text-ink">
                  <span className="font-semibold">{qty} ×</span> {product.name}
                </span>
                <span className="shrink-0 font-medium text-ink">{inr(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <Link href="/cart" className="mt-3 inline-block text-sm font-medium text-brand-600 underline underline-offset-2">
            Edit cart
          </Link>
        </section>

        <OrderSummary subtotal={subtotal} delivery={delivery} total={total}>
          <div className="mt-5">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => {
                  setTerms(e.target.checked);
                  if (errors.acceptTerms) setErrors((p) => ({ ...p, acceptTerms: "" }));
                }}
                aria-invalid={errors.acceptTerms ? true : undefined}
                aria-describedby={errors.acceptTerms ? "co-terms-err" : undefined}
                className="mt-0.5 size-4 shrink-0 accent-brand-600"
              />
              <span>
                I agree to the{" "}
                <Link href="/terms-and-conditions" target="_blank" className="font-medium text-brand-600 underline underline-offset-2">
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link href="/refund-policy" target="_blank" className="font-medium text-brand-600 underline underline-offset-2">
                  Refund Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p id="co-terms-err" className="mt-1.5 text-sm text-red-700">
                {errors.acceptTerms}
              </p>
            )}
          </div>
          {formError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {formError}
            </p>
          )}
          <button type="submit" disabled={busy || !ready} className="btn-dark mt-5 w-full py-3 text-base disabled:opacity-70">
            {busy ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <Lock aria-hidden="true" className="size-5" />}
            {busy ? "Placing order…" : `Pay ${inr(total)}`}
          </button>
        </OrderSummary>
      </div>
    </form>
  );
}
