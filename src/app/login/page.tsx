"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [signupEmail, setSignupEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    const nextParam = new URLSearchParams(window.location.search).get("next") ?? "/account";
    const destination = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

    try {
      const supabase = createClient();
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(destination);
        router.refresh();
      } else {
        const fullName = String(form.get("full_name") ?? "").trim();
        const marketingOptIn = form.get("marketing_opt_in") === "on";
        setSignupEmail(email);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, marketing_opt_in: marketingOptIn },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace(destination);
          router.refresh();
        } else {
          setMessage("Check your email for the confirmation link. After confirming, you can sign in.");
        }
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function resendConfirmation() {
    if (!signupEmail) return;
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const destination = new URLSearchParams(window.location.search).get("next") ?? "/account";
      const safeDestination = destination.startsWith("/") && !destination.startsWith("//") ? destination : "/account";
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: signupEmail,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeDestination)}` },
      });
      if (error) throw error;
      setMessage("Confirmation link requested. Check your inbox and spam folder.");
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Could not request another confirmation email.";
      setMessage(detail.toLowerCase().includes("rate limit") ? "Supabase is temporarily limiting emails. Wait before trying again; repeated attempts will not send it sooner." : detail);
    } finally {
      setBusy(false);
    }
  }

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  return (
    <main className="portal-page">
      <div className="auth-shell">
        <p className="eyebrow">BURUNZ account</p>
        <h1 className="portal-heading">{mode === "signin" ? "Welcome back." : "Create your account."}</h1>
        <p className="portal-lede">Sign in to see your orders and contact customer support.</p>
        {!configured && <div className="portal-alert">Supabase is not configured yet. Copy <code>.env.example</code> to <code>.env.local</code> and add your project URL and publishable key.</div>}
        <div className="auth-tabs">
          <button type="button" className="auth-tab" aria-pressed={mode === "signin"} onClick={() => { setMode("signin"); setMessage(""); }}>Sign in</button>
          <button type="button" className="auth-tab" aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
        </div>
        <form className="portal-card" onSubmit={submit}>
          {mode === "signup" && <div className="form-field"><label htmlFor="full_name">Name</label><input id="full_name" name="full_name" autoComplete="name" minLength={2} required /></div>}
          <div className="form-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
          <div className="form-field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required /></div>
          {mode === "signup" && <label className="portal-check"><input name="marketing_opt_in" type="checkbox" /> Email me BURUNZ new arrivals and offers. I can unsubscribe any time.</label>}
          <button className="portal-button" type="submit" disabled={busy || !configured}>{busy ? "Please waitâ€¦" : mode === "signin" ? "Sign in" : "Create account"}</button>
          {message && <p className="portal-message" role="status">{message}</p>}
          {mode === "signup" && signupEmail && <button className="portal-link resend-link" type="button" disabled={busy} onClick={resendConfirmation}>Resend confirmation link</button>}
        </form>
      </div>
    </main>
  );
}

