"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import FormMessage from "@/components/auth/form-message";
import FormField from "@/components/ui/form-field";
import SubmitButton from "@/components/ui/submit-button";
import {
  FCM_TOKEN_STORAGE_KEY,
  requestNotificationToken,
} from "@/features/notifications/notification-client";
import { postAuth, saveAuthToken } from "./auth-api";

type LoginResponse = {
  success: true;
  token: string;
  user: { role: "ADMIN" | "RECRUITER" | "CANDIDATE" };
};

export default function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();
  const [fcm_token, setFcmtoken] = useState("")

  useEffect(() => {
    async function fun() {
      const token = await requestNotificationToken()
      console.log("fcm:token", token)
      setFcmtoken(token)
    }
    fun()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(undefined);

    const form = new FormData(event.currentTarget);

    try {


      const response = await postAuth<LoginResponse>("/api/auth/login", {
        email: form.get("email"),
        password: form.get("password"),
        fcm_token: fcm_token,
      });
      saveAuthToken(response.token);
      setMessage({ type: "success", text: "Welcome back. You’re signed in." });
      router.push(response.user.role === "CANDIDATE" ? "/candidate" : "/admin");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to sign in",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {message && <FormMessage type={message.type}>{message.text}</FormMessage>}
      <FormField
        autoComplete="email"
        label="Email address"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      <FormField
        autoComplete="current-password"
        label="Password"
        name="password"
        placeholder="Enter your password"
        required
        type="password"
      />
      <SubmitButton loading={loading} loadingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
