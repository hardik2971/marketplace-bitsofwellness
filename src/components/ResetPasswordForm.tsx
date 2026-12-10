"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Field, fieldClass } from "./forms/Field";
import { passwordIssues } from "@/lib/validation";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const issues = passwordIssues(password);
    const errs = {
      password: issues.length ? `Password needs ${issues.join(", ")}.` : undefined,
      confirm: password !== confirm ? "Passwords do not match." : undefined,
    };
    setErrors(errs);
    if (errs.password || errs.confirm) return;
    setState("busy");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error);
      setState("done");
    } catch (err) {
      setErrors({ form: (err instanceof Error && err.message) || "Something went wrong. Please try again." });
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <>
        <p role="status" className="mt-6 flex items-center gap-2 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-800">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" /> Your new password is set.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full py-3 text-base">
          Log in
        </Link>
      </>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
      <Field label="New password" required error={errors.password} hint="At least 8 characters with upper and lower case letters, a number and a symbol">
        {(a) => (
          <input {...a} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass(errors.password)} />
        )}
      </Field>
      <Field label="Confirm new password" required error={errors.confirm}>
        {(a) => (
          <input {...a} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={fieldClass(errors.confirm)} />
        )}
      </Field>
      {errors.form && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {errors.form}{" "}
          <Link href="/forgot-password" className="font-semibold underline">
            Get a new link
          </Link>
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className="btn-primary w-full py-3 text-base disabled:opacity-70">
        {state === "busy" && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
        Save new password
      </button>
    </form>
  );
}
