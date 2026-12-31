import { revalidatePath } from "next/cache";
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

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!isSupabaseConfigured()) {
    return <main className="portal-main"><p className="eyebrow">Admin</p><h1 className="portal-heading">Admin dashboard.</h1><div className="portal-alert">Configure Supabase before using the admin portal.</div></main>;
  }
  const { notice } = await searchParams;
  const supabase = await requireAdmin();
  const [{ data: orders }, { data: tickets }, { data: profiles }] = await Promise.all([
    supabase.from("orders").select("id,user_id,order_number,status,total_amount,currency,created_at").order("created_at", { ascending: false }),
    supabase.from("support_tickets").select("id,user_id,subject,message,status,admin_reply,created_at").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,email,full_name"),
  ]);
  const customerById = new Map((profiles ?? []).map((profile) => [profile.id, profile.email]));
  const noticeText: Record<string, string> = {
    "customer-not-found": "No customer account has that email yet. Ask them to create an account first.",
    "invalid-order": "Enter a valid customer email, order number, and total.",
    "order-save-failed": "The order could not be saved. Check that the order number is unique.",
    "order-created": "Order record created.",
  };

  return <main className="portal-page"><div className="portal-main"><p className="eyebrow">BURUNZ management</p><h1 className="portal-heading">Admin dashboard.</h1><p className="portal-lede">Manage customer order records and support requests.</p>{notice && noticeText[notice] && <p className="portal-message" role="status">{noticeText[notice]}</p>}
    <section className="portal-card"><h2>Add an order record</h2><p className="portal-lede">Use this for an order placed through another channel. The checkout and payment flow is not connected yet.</p><form action={createOrder} className="portal-grid"><div className="form-field"><label htmlFor="email">Customer email</label><input id="email" name="email" type="email" required /></div><div className="form-field"><label htmlFor="order_number">Order number</label><input id="order_number" name="order_number" required /></div><div className="form-field"><label htmlFor="total_amount">Total (INR)</label><input id="total_amount" name="total_amount" type="number" min="0" step="0.01" required /></div><div className="form-field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue="pending">{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></div><div><button className="portal-button" type="submit">Add order record</button></div></form></section>
    <section className="portal-card"><h2>Orders</h2>{!orders?.length ? <p className="portal-empty">No order records yet.</p> : <div className="portal-list">{orders.map((order) => <article className="portal-row" key={order.id}><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>{order.order_number}</h3><span className="portal-meta">{customerById.get(order.user_id) ?? order.user_id}</span></div><p className="portal-meta">{new Date(order.created_at).toLocaleDateString()} · {order.currency} {Number(order.total_amount).toLocaleString()}</p><form action={updateOrder} className="portal-actions"><input type="hidden" name="id" value={order.id} /><select className="portal-select" name="status" defaultValue={order.status}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select><button className="portal-button" type="submit">Save status</button></form></article>)}</div>}</section>
    <section className="portal-card"><h2>Support requests</h2>{!tickets?.length ? <p className="portal-empty">No support requests yet.</p> : <div className="portal-list">{tickets.map((ticket) => <article className="portal-row" key={ticket.id}><h3>{ticket.subject}</h3><div className="portal-meta"><span>{customerById.get(ticket.user_id) ?? ticket.user_id}</span><span>{new Date(ticket.created_at).toLocaleDateString()}</span><span className="portal-status">{ticket.status}</span></div><p className="portal-lede">{ticket.message}</p><form action={updateTicket} className="portal-actions"><input type="hidden" name="id" value={ticket.id} /><select className="portal-select" name="status" defaultValue={ticket.status}>{ticketStatuses.map((status) => <option key={status}>{status}</option>)}</select><textarea name="admin_reply" defaultValue={ticket.admin_reply ?? ""} placeholder="Reply to customer" aria-label="Reply to customer" /><button className="portal-button" type="submit">Save reply</button></form></article>)}</div>}</section>
  </div></main>;
}
