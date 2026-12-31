import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ProductEditor } from "./product-editor";

export const instant = false;

export default async function AdminProductsPage() {
  if (!isSupabaseConfigured()) return <main className="portal-main"><h1 className="portal-heading">Product management.</h1><div className="portal-alert">Configure Supabase before using the admin portal.</div></main>;
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/products");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/account");
  const { data, error } = await supabase.from("products").select("id,slug,name,category,audience,family,description,inspiration,volume_ml,notes_top,notes_heart,notes_base,price,image_url,image_path,tone,is_active,sort_order,product_images(id,image_url,image_path,alt_text,sort_order)").order("category").order("sort_order");
  return <main className="portal-page"><div className="portal-main"><Link href="/admin" className="portal-link">â† Admin dashboard</Link><p className="eyebrow" style={{ marginTop: 26 }}>BURUNZ catalogue</p><h1 className="portal-heading">Products & images.</h1><p className="portal-lede">Change product details here. Hidden products stay in your catalogue but disappear from the public shop.</p>{error && <div className="portal-alert">Could not load products. Run <code>supabase/admin-enhancements.sql</code> in Supabase SQL Editor first.</div>}<ProductEditor initialProducts={(data ?? []) as Parameters<typeof ProductEditor>[0]["initialProducts"]} /></div></main>;
}

