"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import FormMessage from "@/components/auth/form-message";
import FormField from "@/components/ui/form-field";
import SubmitButton from "@/components/ui/submit-button";
import { postAuth, saveAuthToken } from "./auth-api";

type VerifyResponse = {
  success: true;
  data: {
    token: string;
    user: { role: "ADMIN" | "RECRUITER" | "CANDIDATE" };
  };
};

export default function VerifyOtpForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(undefined);

    const form = new FormData(event.currentTarget);

    try {
      const response = await postAuth<VerifyResponse>("/api/auth/verify-otp", {
        email: form.get("email"),
        otp: form.get("otp"),
      });
      saveAuthToken(response.data.token);
      setMessage({ type: "success", text: "Email verified successfully." });
      router.push(response.data.user.role === "CANDIDATE" ? "/candidate" : "/admin");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to verify code",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {message && <FormMessage type={message.type}>{message.text}</FormMessage>}
      <FormField
        defaultValue={initialEmail}
        label="Email address"
        name="email"
        placeholder="you@example.com"
        readOnly={Boolean(initialEmail)}
        required
        type="email"
      />
      <FormField
        autoComplete="one-time-code"
        className="otp-input"
        inputMode="numeric"
        label="Verification code"
        maxLength={4}
        minLength={4}
        name="otp"
        pattern="[0-9]{4}"
        placeholder="0000"
        required
      />
      <SubmitButton loading={loading} loadingLabel="Verifying…">
        Verify email
      </SubmitButton>
    </form>
  );
}
