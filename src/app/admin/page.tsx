import { revalidatePath } from "next/cache";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

const orderStatuses = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];
const ticketStatuses = ["open", "waiting", "closed"];

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/account");
  return supabase;
}

async function updateOrder(formData: FormData) {
  "use server";
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !orderStatuses.includes(status)) return;
  await supabase.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/account");
}

async function createOrder(formData: FormData) {
  "use server";
  const supabase = await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const orderNumber = String(formData.get("order_number") ?? "").trim();
  const amount = Number(formData.get("total_amount"));
  const status = String(formData.get("status") ?? "pending");
  if (!email || !orderNumber || !Number.isFinite(amount) || amount < 0 || !orderStatuses.includes(status)) redirect("/admin?notice=invalid-order");
  const { data: customer } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (!customer) redirect("/admin?notice=customer-not-found");
  const { error } = await supabase.from("orders").insert({ user_id: customer.id, order_number: orderNumber, total_amount: amount, currency: "INR", status });
  if (error) redirect("/admin?notice=order-save-failed");
  revalidatePath("/admin");
  redirect("/admin?notice=order-created");
}

async function updateTicket(formData: FormData) {
  "use server";
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const adminReply = String(formData.get("admin_reply") ?? "").trim();
  if (!id || !ticketStatuses.includes(status)) return;
  await supabase.from("support_tickets").update({ status, admin_reply: adminReply || null, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/account");
}

async function saveCampaignDraft(formData: FormData) {
  "use server";
  const supabase = await requireAdmin();
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!subject || !body || subject.length > 160 || body.length > 5000) redirect("/admin?notice=campaign-invalid");
  const { error } = await supabase.from("marketing_campaigns").insert({ subject, body });
  if (error) redirect("/admin?notice=campaign-save-failed");
  revalidatePath("/admin");
  redirect("/admin?notice=campaign-saved");
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!isSupabaseConfigured()) {
    return <main className="portal-main"><p className="eyebrow">Admin</p><h1 className="portal-heading">Admin dashboard.</h1><div className="portal-alert">Configure Supabase before using the admin portal.</div></main>;
  }
  await connection();
  const { notice } = await searchParams;
  const supabase = await requireAdmin();
  const [{ data: orders }, { data: tickets }, { data: profiles }, { data: visits }, { data: subscribers }, { data: campaigns }] = await Promise.all([
    supabase.from("orders").select("id,user_id,order_number,status,total_amount,currency,created_at").order("created_at", { ascending: false }),
    supabase.from("support_tickets").select("id,user_id,subject,message,status,admin_reply,created_at").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,email,full_name"),
    supabase.from("site_visits_daily").select("visit_date,page_path,visits").order("visit_date", { ascending: false }),
    supabase.from("profiles").select("email,full_name,created_at").eq("marketing_opt_in", true).order("created_at", { ascending: false }),
    supabase.from("marketing_campaigns").select("id,subject,body,created_at").order("created_at", { ascending: false }).limit(10),
  ]);
  const customerById = new Map((profiles ?? []).map((profile) => [profile.id, profile.email]));
  const noticeText: Record<string, string> = {
    "customer-not-found": "No customer account has that email yet. Ask them to create an account first.",
    "invalid-order": "Enter a valid customer email, order number, and total.",
    "order-save-failed": "The order could not be saved. Check that the order number is unique.",
    "order-created": "Order record created.",
    "campaign-invalid": "Enter a subject and message for the campaign draft.",
    "campaign-save-failed": "Could not save the campaign. Run the admin enhancements SQL first.",
    "campaign-saved": "Campaign draft saved. It has not been emailed.",
  };
  const visitTotal = (visits ?? []).reduce((sum, row) => sum + Number(row.visits), 0);
  const uniqueDays = new Set((visits ?? []).map((row) => row.visit_date)).size;

  return <main className="portal-page"><div className="portal-main"><p className="eyebrow">BURUNZ management</p><h1 className="portal-heading">Admin dashboard.</h1><p className="portal-lede">Manage catalogue, orders, support, website traffic, and marketing preferences.</p>{notice && noticeText[notice] && <p className="portal-message" role="status">{noticeText[notice]}</p>}
    <section className="portal-card"><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><div><h2>Product catalogue</h2><p className="portal-lede">Upload images, update prices, and control which products appear on the homepage.</p></div><Link className="portal-button portal-button-link" href="/admin/products">Manage products</Link></div></section>
    <section className="portal-card"><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><div><h2>Brand images</h2><p className="portal-lede">Replace the homepage hero, new arrivals, and philosophy photos.</p></div><Link className="portal-button portal-button-link" href="/admin/media">Manage homepage images</Link></div></section>
    <section className="portal-card"><h2>Website visits</h2><div className="portal-metrics"><div><strong>{visitTotal.toLocaleString()}</strong><span>Public page visits recorded</span></div><div><strong>{uniqueDays}</strong><span>Days with activity</span></div></div><p className="portal-lede">Counts are anonymous totals by page and day. The dashboard does not identify individual visitors.</p>{!visits?.length && <p className="portal-empty">No visits recorded yet. Run the admin enhancements SQL to turn on the counter.</p>}</section>
    <section className="portal-card"><h2>New arrival email drafts</h2><p className="portal-lede">Only customers who checked the email updates box appear in this audience. No emails are sent because an email provider has not been set up.</p><p className="portal-message"><strong>{subscribers?.length ?? 0}</strong> opted-in customer{(subscribers?.length ?? 0) === 1 ? "" : "s"}</p>{!!subscribers?.length && <details className="subscriber-list"><summary>View opted-in customers</summary><div className="portal-list">{subscribers.map((person) => <div className="portal-row" key={person.email}><strong>{person.full_name || "BURUNZ customer"}</strong><span className="portal-meta">{person.email}</span></div>)}</div></details>}<form action={saveCampaignDraft} className="portal-grid"><div className="form-field"><label htmlFor="campaign-subject">Email subject</label><input id="campaign-subject" name="subject" maxLength={160} required placeholder="A new arrival from BURUNZ" /></div><div className="form-field"><label htmlFor="campaign-body">Message</label><textarea id="campaign-body" name="body" maxLength={5000} required placeholder="Write your new arrival announcementâ€¦" /></div><button className="portal-button" type="submit">Save campaign draft</button></form>{!!campaigns?.length && <div className="portal-list" style={{ marginTop: 22 }}><h3>Saved drafts</h3>{campaigns.map((campaign) => <article className="portal-row" key={campaign.id}><h3>{campaign.subject}</h3><p className="portal-meta">Draft Â· {new Date(campaign.created_at).toLocaleDateString()}</p><p className="portal-lede">{campaign.body}</p></article>)}</div>}</section>
    <section className="portal-card"><h2>Add an order record</h2><p className="portal-lede">Use this for an order placed through another channel. The checkout and payment flow is not connected yet.</p><form action={createOrder} className="portal-grid"><div className="form-field"><label htmlFor="email">Customer email</label><input id="email" name="email" type="email" required /></div><div className="form-field"><label htmlFor="order_number">Order number</label><input id="order_number" name="order_number" required /></div><div className="form-field"><label htmlFor="total_amount">Total (INR)</label><input id="total_amount" name="total_amount" type="number" min="0" step="0.01" required /></div><div className="form-field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue="pending">{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></div><div><button className="portal-button" type="submit">Add order record</button></div></form></section>
    <section className="portal-card"><h2>Orders</h2>{!orders?.length ? <p className="portal-empty">No order records yet.</p> : <div className="portal-list">{orders.map((order) => <article className="portal-row" key={order.id}><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>{order.order_number}</h3><span className="portal-meta">{customerById.get(order.user_id) ?? order.user_id}</span></div><p className="portal-meta">{new Date(order.created_at).toLocaleDateString()} Â· {order.currency} {Number(order.total_amount).toLocaleString()}</p><form action={updateOrder} className="portal-actions"><input type="hidden" name="id" value={order.id} /><select className="portal-select" name="status" defaultValue={order.status}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select><button className="portal-button" type="submit">Save status</button></form></article>)}</div>}</section>
    <section className="portal-card"><h2>Support requests</h2>{!tickets?.length ? <p className="portal-empty">No support requests yet.</p> : <div className="portal-list">{tickets.map((ticket) => <article className="portal-row" key={ticket.id}><h3>{ticket.subject}</h3><div className="portal-meta"><span>{customerById.get(ticket.user_id) ?? ticket.user_id}</span><span>{new Date(ticket.created_at).toLocaleDateString()}</span><span className="portal-status">{ticket.status}</span></div><p className="portal-lede">{ticket.message}</p><form action={updateTicket} className="portal-actions"><input type="hidden" name="id" value={ticket.id} /><select className="portal-select" name="status" defaultValue={ticket.status}>{ticketStatuses.map((status) => <option key={status}>{status}</option>)}</select><textarea name="admin_reply" defaultValue={ticket.admin_reply ?? ""} placeholder="Reply to customer" aria-label="Reply to customer" /><button className="portal-button" type="submit">Save reply</button></form></article>)}</div>}</section>
  </div></main>;
}

