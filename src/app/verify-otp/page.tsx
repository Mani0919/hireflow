import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/auth-shell";
import VerifyOtpForm from "@/features/auth/verify-otp-form";

export const metadata: Metadata = { title: "Verify email · Jobspace" };

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email = "" } = await searchParams;

  return (
    <AuthShell
      description="Enter the four-digit code generated for your account. It expires in five minutes."
      eyebrow="One last step"
      footer={<>Wrong email? <Link href="/register">Start again</Link></>}
      title="Verify your email"
    >
      <VerifyOtpForm initialEmail={email} />
    </AuthShell>
  );
}
