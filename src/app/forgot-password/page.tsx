import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your BitesOfWellness account password.",
  alternates: { canonical: "/forgot-password" },
  robots: { index: true, follow: true },
};

export default async function ForgotPasswordPage() {
  const { contact } = await getCatalog();
  return (
    <section className="bg-soft py-12 lg:py-20">
      <div className="container-x flex justify-center">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-card sm:p-8">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Mail aria-hidden="true" className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-ink">Forgot your password?</h1>
          <p className="mt-3 text-base leading-7 text-body">Enter the email you registered with and we&apos;ll send you a link to set a new one.</p>
          <ForgotPasswordForm supportEmail={contact.email} />
          <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-brand-600 underline underline-offset-2">
            Back to login
          </Link>
        </div>
      </div>
    </section>
  );
}
