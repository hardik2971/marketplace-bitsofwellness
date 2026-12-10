import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set a New Password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) redirect("/forgot-password");
  return (
    <section className="bg-soft py-12 lg:py-20">
      <div className="container-x flex justify-center">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-center text-2xl font-semibold text-ink">Set a new password</h1>
          <ResetPasswordForm token={token} />
        </div>
      </div>
    </section>
  );
}
