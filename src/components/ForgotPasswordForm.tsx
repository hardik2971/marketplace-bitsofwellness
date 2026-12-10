"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Field, fieldClass } from "./forms/Field";
import { EMAIL_RE } from "@/lib/validation";

export function ForgotPasswordForm({ supportEmail }: { supportEmail: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError("Enter a valid email address.");
    setError("");
    setFailed(false);
    setState("busy");
    const res = await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    setFailed(!res?.ok);
    setState(res?.ok ? "sent" : "idle");
  }

  if (state === "sent") {
    return (
      <p role="status" className="mt-6 flex items-start gap-2 rounded-lg bg-brand-50 px-4 py-3 text-left text-sm leading-6 text-brand-800">
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        If there is an account for {email.trim()}, a link to set a new password is on its way. It works for 1 hour. Check your spam folder too.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5 text-left">
      <Field label="Email" required error={error}>
        {(a) => (
          <input
            {...a}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com"
            className={fieldClass(error)}
          />
        )}
      </Field>
      {failed && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          We couldn&apos;t send the email. Please try again later, or write to{" "}
          <a href={`mailto:${supportEmail}?subject=Password%20reset`} className="font-semibold underline">
            {supportEmail}
          </a>{" "}
          from the address you registered with.
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className="btn-primary w-full py-3 text-base disabled:opacity-70">
        {state === "busy" && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
        Email me a link
      </button>
    </form>
  );
}
