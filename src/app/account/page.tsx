import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

export const instant = false;

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

async function updateMarketingPreference(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");
  await supabase.from("profiles").update({ marketing_opt_in: formData.get("marketing_opt_in") === "on" }).eq("id", user.id);
  revalidatePath("/account");
}

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    return <main className="portal-main"><p className="eyebrow">Customer account</p><h1 className="portal-heading">Your BURUNZ account.</h1><div className="portal-alert">Set up Supabase and add your local environment values before using customer accounts.</div></main>;
  }

  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const [{ data: profile }, { data: orders }, { data: tickets }] = await Promise.all([
    supabase.from("profiles").select("full_name,email,role,marketing_opt_in").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id,order_number,status,total_amount,currency,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("support_tickets").select("id,subject,message,status,admin_reply,created_at,updated_at").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);

  return (
    <main className="portal-page">
      <div className="portal-main">
        <div className="portal-actions" style={{ justifyContent: "space-between" }}>
          <div><p className="eyebrow">Customer account</p><h1 className="portal-heading">Hello{profile?.full_name ? `, ${profile.full_name}` : ""}.</h1><p className="portal-lede">{profile?.email ?? user.email}</p></div>
          <form action={signOut}><button className="portal-button" type="submit">Sign out</button></form>
        </div>
        <section className="portal-card">
          <h2>Your orders</h2>
          {!orders?.length ? <p className="portal-empty">Your order history will appear here when an order is placed.</p> : <div className="portal-list">{orders.map((order) => <article className="portal-row" key={order.id}><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>Order {order.order_number}</h3><span className="portal-status">{order.status}</span></div><div className="portal-meta"><span>{new Date(order.created_at).toLocaleDateString()}</span><span>{order.currency} {Number(order.total_amount).toLocaleString()}</span></div></article>)}</div>}
        </section>
        <section className="portal-card"><h2>BURUNZ updates</h2><p className="portal-lede">Choose whether you want occasional new arrival and offer emails.</p><form action={updateMarketingPreference} className="portal-actions"><label className="portal-check"><input type="checkbox" name="marketing_opt_in" defaultChecked={profile?.marketing_opt_in ?? false} /> Send me BURUNZ new arrivals and offers</label><button className="portal-button" type="submit">Save preference</button></form></section>
        <section className="portal-card">
          <div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h2>Customer support</h2><Link className="portal-link" href="/account/support/new">Start a support request</Link></div>
          {!tickets?.length ? <p className="portal-empty">No support requests yet.</p> : <div className="portal-list">{tickets.map((ticket) => <article className="portal-row" key={ticket.id}><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>{ticket.subject}</h3><span className="portal-status">{ticket.status}</span></div><p className="portal-lede">{ticket.message}</p>{ticket.admin_reply && <p className="portal-message"><strong>BURUNZ support:</strong> {ticket.admin_reply}</p>}<div className="portal-meta"><span>{new Date(ticket.created_at).toLocaleDateString()}</span></div></article>)}</div>}
        </section>
        {profile?.role === "admin" && <p className="portal-lede"><Link className="portal-link" href="/admin">Open admin dashboard</Link></p>}
      </div>
    </main>
  );
}

