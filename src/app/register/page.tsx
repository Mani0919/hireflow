import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/auth-shell";
import RegisterForm from "@/features/auth/register-form";

export const metadata: Metadata = { title: "Create account · Jobspace" };

export default function RegisterPage() {
  return (
    <AuthShell
      description="Create your candidate account and start building a profile employers notice."
      eyebrow="Get started"
      footer={<>Already have an account? <Link href="/login">Sign in</Link></>}
      title="Create your account"
    >
      <RegisterForm />
    </AuthShell>
  );
}
