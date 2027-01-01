"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Photo = { id: string; image_url: string; alt_text: string };
type Item = { id: string; slug: string; name: string; category: "perfume" | "candle"; family: string; audience: string; description: string; inspiration: string; volume_ml: number | null; notes_top: string; notes_heart: string; notes_base: string; price: number | null; image_url: string; product_images: Photo[] };

export function CategoryProducts({ slug }: { slug: string[] }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    let query = supabase.from("products").select("id,slug,name,category,family,audience,description,inspiration,volume_ml,notes_top,notes_heart,notes_base,price,image_url,product_images(id,image_url,alt_text)").eq("is_active", true).order("sort_order");
    if (slug[0] === "all") query = query.in("category", ["perfume", "candle"]);
    else query = query.eq("category", slug[0] === "candles" ? "candle" : "perfume");
    if (slug[0] === "perfumes") {
      const audience = slug[1] ?? "unisex";
      query = query.in("audience", [audience, "all"]);
    }
    void query.then(({ data }) => {
      setItems((data ?? []) as Item[]);
      setLoaded(true);
    });
  }, [slug, configured]);

  if (!configured) return <section className="category-products"><p className="portal-empty">Connect Supabase to load the BURUNZ product catalogue.</p></section>;
  if (!loaded) return <section className="category-products"><p className="portal-empty">Loading the BURUNZ edit…</p></section>;
  if (!items.length) return <section className="category-products"><p className="portal-empty">This collection is being prepared. Please check back soon.</p></section>;

  return <section className="category-products"><div className="category-product-grid">{items.map((item) => {
    const gallery = [...(item.image_url ? [{ id: "main", image_url: item.image_url, alt_text: item.name }] : []), ...(item.product_images ?? [])];
    const selected = photos[item.id] ?? item.image_url;
    return <article className="category-product-card" key={item.id}>
      <Link className="category-product-image category-product-image-link" href={`/products/item/${item.slug}`} aria-label={`View ${item.name} details`}>{selected ? <img src={selected} alt={gallery.find((photo) => photo.image_url === selected)?.alt_text || item.name} loading="lazy" /> : <div className="product-image-placeholder"><span>BURUNZ</span><small>Product image coming soon</small></div>}<span className="product-detail-arrow" aria-hidden="true">↗</span></Link>
      {gallery.length > 1 && <div className="category-product-thumbnails" aria-label={`${item.name} photos`}>{gallery.map((photo) => <button type="button" key={photo.id} aria-label={`View ${photo.alt_text || item.name}`} aria-pressed={selected === photo.image_url} onClick={() => setPhotos((current) => ({ ...current, [item.id]: photo.image_url }))}><img src={photo.image_url} alt="" loading="lazy" /></button>)}</div>}
      <div className="category-product-info"><div><h2><Link className="product-title-link" href={`/products/item/${item.slug}`}>{item.name}</Link></h2><p>{item.family}</p><p className="product-spec-line">{item.category === "candle" ? "Candle" : item.audience !== "all" ? item.audience : "Perfume"}{item.volume_ml ? ` · ${item.volume_ml} ml` : ""}</p>{item.description && <p className="category-product-description">{item.description}</p>}</div><strong>{item.price === null ? "Coming soon" : `₹${Number(item.price).toLocaleString("en-IN")}`}</strong></div>
    </article>;
  })}</div></section>;
}

