"use client";

import { useState } from "react";
import { CircleArrowRight, CircleCheck, LoaderCircle } from "lucide-react";

const inquiryTypes = ["Product Question", "Help Choosing a Product", "My Order", "Delivery", "Return or Refund", "Other"];

const countryCodes = [
  { code: "+91", label: "+91 (India)" },
  { code: "+1", label: "+1 (USA)" },
  { code: "+44", label: "+44 (UK)" },
  { code: "+971", label: "+971 (UAE)" },
  { code: "+61", label: "+61 (Australia)" },
  { code: "+65", label: "+65 (Singapore)" },
];

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [inquiry, setInquiry] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Something went wrong.");
      setStatus("sent");
      form.reset();
      setInquiry("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const req = (
    <span aria-hidden="true" className="text-sale">
      {" "}
      *
    </span>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="overflow-hidden rounded-2xl border border-line bg-white">
      <h2 className="border-b border-line px-4 py-4 text-base font-semibold text-ink sm:px-5">
        Your Message
      </h2>

      <div className="space-y-6 px-4 py-6 sm:px-6">
        <div>
          <label htmlFor="inquiry" className="text-base text-ink">
            What is it about?{req}
          </label>
          <select
            id="inquiry"
            name="inquiry"
            required
            value={inquiry}
            onChange={(e) => setInquiry(e.target.value)}
            className={`field mt-2 ${inquiry ? "text-ink" : "text-gray-500"}`}
          >
            <option value="" disabled>
              Choose one
            </option>
            {inquiryTypes.map((t) => (
              <option key={t} value={t} className="text-ink">
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="name" className="text-base text-ink">
              Full Name{req}
            </label>
            <input id="name" name="name" required minLength={2} autoComplete="name" placeholder="Your name" className="field mt-2" />
          </div>
          <div>
            <label htmlFor="email" className="text-base text-ink">
              Email{req}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="example@gmail.com"
              className="field mt-2"
            />
          </div>
          <div>
            <label htmlFor="phone" className="text-base text-ink">
              Phone{req}
            </label>
            <div className="mt-2 flex rounded-lg border border-line focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
              <label htmlFor="country" className="sr-only">
                Country code
              </label>
              <select
                id="country"
                name="country"
                defaultValue="+91"
                autoComplete="tel-country-code"
                className="rounded-l-lg border-r border-line bg-white py-3 pr-2 pl-3 text-[15px] text-ink focus:outline-none"
              >
                {countryCodes.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                inputMode="tel"
                pattern="[0-9\s\-]{6,15}"
                autoComplete="tel-national"
                placeholder="Phone Number"
                className="min-w-0 flex-1 rounded-r-lg bg-white px-4 py-3 text-[15px] text-ink placeholder:text-gray-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="message" className="text-base text-ink">
            Message <span className="text-muted">(optional)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder="Your question. For an order, please add the order number."
            className="field mt-2 resize-y"
          />
        </div>

        {status === "sent" && (
          <p role="status" className="flex items-center gap-2 rounded-lg bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
            <CircleCheck aria-hidden="true" className="size-5" />
            Thank you! Your message has been received. We will get back to you within 1-2 business days.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-line px-4 py-4 sm:px-6">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 rounded-lg bg-gray-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-70"
        >
          {status === "sending" ? "Sending…" : "Send Message"}
          {status === "sending" ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : (
            <CircleArrowRight aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>
    </form>
  );
}
