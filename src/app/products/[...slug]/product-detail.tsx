"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Product = { id: string; slug: string; name: string; category: "perfume" | "candle"; audience: string; family: string; description: string; inspiration: string; volume_ml: number | null; notes_top: string; notes_heart: string; notes_base: string; price: number | null; image_url: string; product_images: { id: string; image_url: string; alt_text: string }[] };
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function ProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const supabase = createClient();
    let alive = true;
    void supabase.from("products").select("id,slug,name,category,audience,family,description,inspiration,volume_ml,notes_top,notes_heart,notes_base,price,image_url,product_images(id,image_url,alt_text)").eq("slug", slug).eq("is_active", true).maybeSingle().then(({ data }) => {
      if (!alive) return;
      setProduct(data as Product | null);
      setSelectedImage(data?.image_url ?? data?.product_images?.[0]?.image_url ?? "");
      setLoaded(true);
    });
    return () => { alive = false; };
  }, [slug]);

  if (!loaded) return <main className="product-detail-page"><div className="portal-empty">Loading the BURUNZ product…</div></main>;
  if (!product) return <main className="product-detail-page"><p className="eyebrow">BURUNZ / PRODUCT</p><h1>Product not found.</h1><p>This product may be hidden or no longer available.</p><Link className="button button-dark" href="/">Back to BURUNZ</Link></main>;
  const homeHref = product.category === "candle" ? "/products/candles" : `/products/perfumes/${product.audience === "him" || product.audience === "her" ? product.audience : "unisex"}`;
  const gallery = [...(product.image_url ? [{ id: "main", image_url: product.image_url, alt_text: product.name }] : []), ...(product.product_images ?? [])];

  return <main className="product-detail-page">
    <div className="announcement">DISCOVER THE ART OF FINE FRAGRANCE</div>
    <header className="site-header product-detail-header"><Link className="bag-link" href={homeHref}>Collection</Link><Link className="wordmark" href="/" aria-label="BURUNZ home">BURUNZ</Link><div className="header-actions"><Link className="account-link bag-link" href="/#collection">All Products</Link><Link className="account-link bag-link" href="/login">Account</Link><Link className="account-link bag-link" href="/?openBag=1#home">Bag</Link></div></header>
    <nav className="product-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={homeHref}>{product.category === "candle" ? "Candles" : "Perfumes"}</Link><span>/</span><span>{product.name}</span></nav>
    <section className="product-detail-layout">
      <div className="product-detail-gallery"><div className="product-detail-main-image">{selectedImage ? <img src={selectedImage} alt={gallery.find((image) => image.image_url === selectedImage)?.alt_text || product.name} /> : <div className="product-image-placeholder"><span>BURUNZ</span><small>Product image coming soon</small></div>}</div>
        {gallery.length > 1 && <div className="product-detail-thumbnails">{gallery.map((image) => <button type="button" key={image.id} aria-label={`Show ${image.alt_text || product.name} image`} aria-pressed={selectedImage === image.image_url} onClick={() => setSelectedImage(image.image_url)}><img src={image.image_url} alt="" /></button>)}</div>}
      </div>
      <div className="product-detail-copy"><p className="eyebrow">{product.category === "candle" ? "The candle edit" : `${product.audience} / BURUNZ fragrance`}</p><h1>{product.name}</h1>{product.family && <p className="product-detail-family">{product.family}</p>}<p className="product-detail-price">{product.price === null ? "Coming soon" : money(Number(product.price))}</p>
        <div className="product-detail-specs">{product.category === "perfume" && <span>{product.audience}</span>}{product.volume_ml && <span>{product.volume_ml} ml</span>}{product.category === "candle" && <span>BURUNZ candle</span>}</div>
        {product.description && <p className="product-detail-description">{product.description}</p>}<p className="product-coming-soon">A considered BURUNZ signature, ready to make your own.</p><Link className="button button-dark product-detail-back" href={homeHref}>Explore the collection <span aria-hidden="true">↗</span></Link>
        {(product.notes_top || product.notes_heart || product.notes_base) && <section className="product-detail-section"><p className="eyebrow">The composition</p><h2>Fragrance notes</h2><div className="product-note-pyramid">{product.notes_top && <div><span>01 / OPENING</span><strong>{product.notes_top}</strong></div>}{product.notes_heart && <div><span>02 / HEART</span><strong>{product.notes_heart}</strong></div>}{product.notes_base && <div><span>03 / DRY DOWN</span><strong>{product.notes_base}</strong></div>}</div></section>}
        {product.inspiration && <section className="product-detail-section"><p className="eyebrow">The thought behind it</p><h2>Inspiration</h2><p>{product.inspiration}</p></section>}
      </div>
    </section>
    <footer className="site-footer product-detail-footer"><div className="footer-top"><div><Link className="footer-mark" href="/">BURUNZ</Link><p>The art of fine fragrance.</p></div><div className="footer-links"><Link href="/customer-care">Customer care</Link><Link href="/philosophy">Our philosophy</Link></div><Link className="back-top" href="/">Back to BURUNZ ↗</Link></div><div className="footer-bottom"><span>© 2026 BURUNZ. ALL RIGHTS RESERVED.</span><span>FRAGRANCE, CONSIDERED.</span></div></footer>
  </main>;
}

