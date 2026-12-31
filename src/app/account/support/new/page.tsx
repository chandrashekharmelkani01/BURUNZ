"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewSupportRequest() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?next=/account/support/new");
        return;
      }
      const { error } = await supabase.from("support_tickets").insert({
        user_id: user.id,
        subject: String(form.get("subject") ?? "").trim(),
        message: String(form.get("message") ?? "").trim(),
      });
      if (error) throw error;
      router.replace("/account?ticket=created");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your request could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return <main className="auth-shell"><p className="eyebrow">Customer support</p><h1 className="portal-heading">How can we help?</h1><p className="portal-lede">Send a message to the BURUNZ support team. Replies will appear in your account.</p><form className="portal-card" onSubmit={submit}><div className="form-field"><label htmlFor="subject">Subject</label><input id="subject" name="subject" maxLength={120} required /></div><div className="form-field"><label htmlFor="message">Your message</label><textarea id="message" name="message" maxLength={5000} required /></div><button className="portal-button" type="submit" disabled={busy || !configured}>{busy ? "Sending…" : "Send support request"}</button>{message && <p className="portal-message" role="status">{message}</p>}</form><p className="portal-lede"><a className="portal-link" href="/account">Back to your account</a></p></main>;
}
