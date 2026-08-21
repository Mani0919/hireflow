import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/auth-shell";
import LoginForm from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Sign in · Jobspace" };

export default function LoginPage() {
  return (
    <AuthShell
      description="Use your email and password to continue to your workspace."
      eyebrow="Welcome back"
      footer={<>New to Jobspace? <Link href="/register">Create an account</Link></>}
      title="Sign in to your account"
    >
      <LoginForm />
    </AuthShell>
  );
}
