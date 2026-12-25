"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    try {
      const { supabase } = await import("@/lib/supabase/client");
      if (mode === "login") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authError) throw authError;
        const role = data.user.app_metadata.role;
        router.push(role === "worker" ? "/worker" : role === "reviewer" ? "/reviewer" : "/map");
        router.refresh();
      } else {
        const { data, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;
        if (data.session) {
          setMessage(
            "Your citizen account is ready. Worker and reviewer workspaces require administrator-assigned roles.",
          );
          router.push("/map");
          router.refresh();
        } else {
          setMessage(
            "Check your email to confirm your account. New accounts do not receive worker or reviewer access.",
          );
        }
      }
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "Authentication is temporarily unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="report-form-card" onSubmit={submit}>
      <label className="field-label">
        Email
        <input autoComplete="email" name="email" required type="email" />
      </label>
      <label className="field-label" style={{ marginTop: 14 }}>
        Password
        <input
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>
      {mode === "register" ? (
        <p>
          New accounts are citizens. Worker and reviewer roles are assigned only by an authorized
          administrator.
        </p>
      ) : null}
      {error ? (
        <p role="alert" style={{ color: "#b43b32" }}>
          {error}
        </p>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
      <button
        className="button button-primary"
        disabled={busy}
        style={{ marginTop: 18 }}
        type="submit"
      >
        {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create citizen account"}
      </button>
      <p style={{ marginTop: 14 }}>
        {mode === "login" ? (
          <>
            New to Mehfooz? <Link href="/register">Create a citizen account</Link>
          </>
        ) : (
          <>
            Already registered? <Link href="/login">Sign in</Link>
          </>
        )}
      </p>
    </form>
  );
}
