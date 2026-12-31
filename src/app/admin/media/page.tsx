import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { MediaEditor } from "./media-editor";

export const instant = false;

export default async function AdminMediaPage() {
  if (!isSupabaseConfigured()) return <main className="portal-main"><h1 className="portal-heading">Homepage images.</h1><div className="portal-alert">Configure Supabase before using the admin portal.</div></main>;
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/media");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/account");
  const { data, error } = await supabase.from("site_content_images").select("content_key,image_url,image_path,alt_text");
  const images = (data ?? []) as { content_key: "home-hero" | "new-arrivals" | "philosophy"; image_url: string; image_path: string; alt_text: string }[];
  return <main className="portal-page"><div className="portal-main"><Link href="/admin" className="portal-link">â† Admin dashboard</Link><p className="eyebrow" style={{ marginTop: 26 }}>BURUNZ visuals</p><h1 className="portal-heading">Homepage images.</h1><p className="portal-lede">Replace the temporary photos later with your own product and brand images.</p>{error && <div className="portal-alert">Run <code>supabase/admin-enhancements.sql</code> in Supabase SQL Editor first.</div>}<MediaEditor initialMedia={images} /></div></main>;
}

