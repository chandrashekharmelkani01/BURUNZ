"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string; slug: string; name: string; category: "perfume" | "candle"; audience: "him" | "her" | "unisex" | "all";
  family: string; description: string; price: number | null; image_url: string; image_path: string; tone: string; is_active: boolean; sort_order: number;
};

const empty: Omit<Product, "id"> = { slug: "", name: "", category: "perfume", audience: "unisex", family: "", description: "", price: 0, image_url: "", image_path: "", tone: "sand", is_active: true, sort_order: 10 };

export function ProductEditor({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [draft, setDraft] = useState<Omit<Product, "id">>(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function edit(product: Product) {
    const { id, ...rest } = product;
    setDraft(rest);
    setEditingId(id);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const slug = String(form.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
    const selectedFile = form.get("image");
    const file = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : null;
    const priceText = String(form.get("price") ?? "").trim();
    try {
      if (!name || !slug) throw new Error("Enter a product name and URL name.");
      if (file && (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) throw new Error("Use a JPG, PNG, or WebP image up to 5 MB.");
      const supabase = createClient();
      let imageUrl = String(form.get("current_image_url") ?? "");
      let imagePath = String(form.get("current_image_path") ?? "");
      if (file) {
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
        const path = `${slug}/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { upsert: true, contentType: file.type });
        if (uploadError) throw uploadError;
        imagePath = path;
        imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      const payload = {
        slug, name,
        category: String(form.get("category")), audience: String(form.get("audience")),
        family: String(form.get("family") ?? "").trim(), description: String(form.get("description") ?? "").trim(),
        price: priceText === "" ? null : Number(priceText), image_url: imageUrl, image_path: imagePath,
        tone: String(form.get("tone") ?? "sand"), is_active: form.get("is_active") === "on", sort_order: Number(form.get("sort_order") ?? 10), updated_at: new Date().toISOString(),
      };
      if (payload.price !== null && (!Number.isFinite(payload.price) || payload.price < 0)) throw new Error("Enter a valid price.");
      const result = editingId
        ? await supabase.from("products").update(payload).eq("id", editingId).select().single()
        : await supabase.from("products").insert(payload).select().single();
      if (result.error) throw result.error;
      setProducts((current) => editingId ? current.map((item) => item.id === editingId ? result.data as Product : item) : [...current, result.data as Product]);
      setDraft(empty);
      setEditingId(null);
      setMessage("Product saved. The storefront will use the updated details.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this product.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <section className="portal-card">
      <h2>{editingId ? "Edit product" : "Add a product"}</h2>
      <p className="portal-lede">Upload a product photo, set its price, and choose whether it appears in the shop.</p>
      <form className="portal-grid" onSubmit={save}>
        <div className="form-field"><label htmlFor="product-name">Product name</label><input id="product-name" name="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required /></div>
        <div className="form-field"><label htmlFor="product-slug">URL name</label><input id="product-slug" name="slug" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="signature-scent" required /></div>
        <div className="form-field"><label htmlFor="product-category">Type</label><select id="product-category" name="category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Product["category"] })}><option value="perfume">Perfume</option><option value="candle">Candle</option></select></div>
        <div className="form-field"><label htmlFor="product-audience">Perfume audience</label><select id="product-audience" name="audience" value={draft.audience} onChange={(e) => setDraft({ ...draft, audience: e.target.value as Product["audience"] })}><option value="him">Him</option><option value="her">Her</option><option value="unisex">Unisex</option><option value="all">All</option></select></div>
        <div className="form-field"><label htmlFor="product-family">Scent / collection line</label><input id="product-family" name="family" value={draft.family} onChange={(e) => setDraft({ ...draft, family: e.target.value })} /></div>
        <div className="form-field"><label htmlFor="product-price">Price in INR (leave blank if coming soon)</label><input id="product-price" name="price" type="number" min="0" step="0.01" value={draft.price ?? ""} onChange={(e) => setDraft({ ...draft, price: e.target.value === "" ? null : Number(e.target.value) })} /></div>
        <div className="form-field"><label htmlFor="product-image">Product image (JPG, PNG, WebP, max 5 MB)</label><input id="product-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" />{draft.image_url && <span className="portal-meta">Current image is set. Choose a file to replace it.</span>}</div>
        <div className="form-field"><label htmlFor="product-tone">Image card style</label><select id="product-tone" name="tone" value={draft.tone} onChange={(e) => setDraft({ ...draft, tone: e.target.value })}><option value="sand">Sand</option><option value="rose">Rose</option><option value="dark">Dark</option></select></div>
        <div className="form-field"><label htmlFor="product-order">Display order</label><input id="product-order" name="sort_order" type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></div>
        <div className="form-field"><label htmlFor="product-description">Description</label><textarea id="product-description" name="description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
        <input type="hidden" name="current_image_url" value={draft.image_url} /><input type="hidden" name="current_image_path" value={draft.image_path} />
        <label className="portal-check"><input type="checkbox" name="is_active" checked={draft.is_active} onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })} /> Show this product in the shop</label>
        <div className="portal-actions"><button className="portal-button" disabled={busy}>{busy ? "Savingâ€¦" : editingId ? "Save changes" : "Add product"}</button>{editingId && <button className="portal-button portal-button-light" type="button" onClick={() => { setDraft(empty); setEditingId(null); }}>Cancel edit</button>}</div>
      </form>
      {message && <p className="portal-message" role="status">{message}</p>}
    </section>
    <section className="portal-card"><h2>Products ({products.length})</h2>{products.length === 0 ? <p className="portal-empty">No products yet. Add the first one above.</p> : <div className="portal-list">{products.map((product) => <article className="portal-row product-admin-row" key={product.id}>{product.image_url && <img src={product.image_url} alt="" /> }<div className="product-admin-details"><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>{product.name}</h3><span className="portal-status">{product.is_active ? "Visible" : "Hidden"}</span></div><p className="portal-meta">{product.category} Â· {product.audience} Â· {product.price === null ? "Coming soon" : `â‚¹${Number(product.price).toLocaleString("en-IN")}`}</p></div><button className="portal-button portal-button-light" type="button" onClick={() => edit(product)}>Edit</button></article>)}</div>}</section>
  </>;
}

