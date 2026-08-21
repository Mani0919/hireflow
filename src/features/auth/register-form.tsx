"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import FormMessage from "@/components/auth/form-message";
import FormField from "@/components/ui/form-field";
import SubmitButton from "@/components/ui/submit-button";
import { postAuth } from "./auth-api";

export default function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();

    try {
      await postAuth("/api/auth/register", {
        name: form.get("name"),
        email,
        password: form.get("password"),
        role: "CANDIDATE",
      });
      router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {error && <FormMessage type="error">{error}</FormMessage>}
      <FormField
        autoComplete="name"
        label="Full name"
        name="name"
        placeholder="Your full name"
        required
      />
      <FormField
        autoComplete="email"
        label="Email address"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      <FormField
        autoComplete="new-password"
        hint="Use at least 8 characters."
        label="Password"
        minLength={8}
        name="password"
        placeholder="Create a password"
        required
        type="password"
      />
      <SubmitButton loading={loading} loadingLabel="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
