"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string; slug: string; name: string; category: "perfume" | "candle"; audience: "him" | "her" | "unisex" | "all";
  family: string; description: string; inspiration: string; volume_ml: number | null; notes_top: string; notes_heart: string; notes_base: string; price: number | null; image_url: string; image_path: string; tone: string; is_active: boolean; sort_order: number;
  product_images?: { id: string; image_url: string; image_path: string; alt_text: string; sort_order: number }[];
};

const empty: Omit<Product, "id"> = { slug: "", name: "", category: "perfume", audience: "unisex", family: "", description: "", inspiration: "", volume_ml: null, notes_top: "", notes_heart: "", notes_base: "", price: 0, image_url: "", image_path: "", tone: "sand", is_active: true, sort_order: 10 };

export function ProductEditor({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [draft, setDraft] = useState<Omit<Product, "id">>(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [message, setMessage] = useState("");
  const candleProducts = products.filter((product) => product.category === "candle");
  const candlesVisible = candleProducts.some((product) => product.is_active);

  function edit(product: Product) {
    const { id, ...rest } = product;
    setDraft(rest);
    setEditingId(id);
    setMessage("");
  }

  async function toggleVisibility(product: Product) {
    const next = !product.is_active;
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("products").update({ is_active: next, updated_at: new Date().toISOString() }).eq("id", product.id);
    if (error) { setMessage(`Could not change visibility: ${error.message}`); return; }
    setProducts((current) => current.map((item) => item.id === product.id ? { ...item, is_active: next } : item));
  }

  async function toggleCandleCategory() {
    if (!candleProducts.length) return;
    const next = !candlesVisible;
    setCategoryBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("products").update({ is_active: next, updated_at: new Date().toISOString() }).eq("category", "candle");
      if (error) throw error;
      setProducts((current) => current.map((product) => product.category === "candle" ? { ...product, is_active: next } : product));
      setMessage(next ? "Candle category is visible to customers." : "Candle category is hidden from customers. Your candle products are saved.");
    } catch (error) {
      setMessage(error instanceof Error ? `Could not update candle category: ${error.message}` : "Could not update candle category.");
    } finally {
      setCategoryBusy(false);
    }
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
        const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
        if (uploadError) throw new Error(`Product image upload failed: ${uploadError.message}`);
        imagePath = path;
        imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      const galleryFiles = form.getAll("gallery_images").filter((entry): entry is File => entry instanceof File && entry.size > 0);
      if (galleryFiles.some((item) => !item.type.startsWith("image/") || item.size > 5 * 1024 * 1024)) throw new Error("Each gallery image must be JPG, PNG, or WebP and no larger than 5 MB.");
      const payload = {
        slug, name,
        category: String(form.get("category")), audience: String(form.get("audience")),
        family: String(form.get("family") ?? "").trim(), description: String(form.get("description") ?? "").trim(),
        inspiration: String(form.get("inspiration") ?? "").trim(), volume_ml: String(form.get("volume_ml") ?? "").trim() === "" ? null : Number(form.get("volume_ml")),
        notes_top: String(form.get("notes_top") ?? "").trim(), notes_heart: String(form.get("notes_heart") ?? "").trim(), notes_base: String(form.get("notes_base") ?? "").trim(),
        price: priceText === "" ? null : Number(priceText), image_url: imageUrl, image_path: imagePath,
        tone: String(form.get("tone") ?? "sand"), is_active: form.get("is_active") === "on", sort_order: Number(form.get("sort_order") ?? 10), updated_at: new Date().toISOString(),
      };
      if (payload.price !== null && (!Number.isFinite(payload.price) || payload.price < 0)) throw new Error("Enter a valid price.");
      if (payload.volume_ml !== null && (!Number.isInteger(payload.volume_ml) || payload.volume_ml < 1)) throw new Error("Enter a valid bottle size in ml.");
      const result = editingId
        ? await supabase.from("products").update(payload).eq("id", editingId).select().single()
        : await supabase.from("products").insert(payload).select().single();
      if (result.error) throw result.error;
      const gallery = await Promise.all(galleryFiles.map(async (galleryFile, index) => {
        const path = `${slug}/gallery/${Date.now()}-${index}-${galleryFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-")}`;
        const { error: galleryUploadError } = await supabase.storage.from("product-images").upload(path, galleryFile, { upsert: true, contentType: galleryFile.type });
        if (galleryUploadError) throw new Error(`Gallery image upload failed: ${galleryUploadError.message}`);
        return { product_id: result.data.id, image_url: supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl, image_path: path, alt_text: name, sort_order: 20 + index };
      }));
      if (gallery.length) {
        const { data: savedImages, error: gallerySaveError } = await supabase.from("product_images").insert(gallery).select();
        if (gallerySaveError) throw new Error(`Gallery details could not be saved: ${gallerySaveError.message}`);
        result.data.product_images = [...(result.data.product_images ?? []), ...(savedImages ?? [])];
      }
      setProducts((current) => editingId ? current.map((item) => item.id === editingId ? { ...result.data, product_images: [...(item.product_images ?? []), ...(result.data.product_images ?? [])] } as Product : item) : [...current, result.data as Product]);
      setDraft(empty);
      setEditingId(null);
      setMessage("Product saved. The storefront will use the updated details.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this product.");
    } finally {
      setBusy(false);
    }
  }

  async function removeGalleryImage(productId: string, imageId: string, imagePath: string) {
    try {
      const supabase = createClient();
      const { error } = await supabase.from("product_images").delete().eq("id", imageId);
      if (error) throw error;
      if (imagePath) await supabase.storage.from("product-images").remove([imagePath]);
      setProducts((current) => current.map((item) => item.id === productId ? { ...item, product_images: (item.product_images ?? []).filter((image) => image.id !== imageId) } : item));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove this image.");
    }
  }

  return <>
    {editingId && <button className="product-editor-backdrop" type="button" aria-label="Close product editor" onClick={() => { setDraft(empty); setEditingId(null); }} />}
    <section className="portal-card"><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><div><h2>Candle category</h2><p className="portal-lede">{candlesVisible ? "Customers can currently see candles on the homepage and menu." : "Candles are hidden from customers. Your saved candle products will stay in the admin catalogue."}</p></div><button className={`portal-button${candlesVisible ? " portal-button-light" : ""}`} type="button" onClick={() => void toggleCandleCategory()} disabled={categoryBusy || !candleProducts.length}>{categoryBusy ? "Updating…" : candlesVisible ? "Hide candles" : "Show candles"}</button></div></section>
    <section className={`portal-card product-editor-panel${editingId ? " is-editing" : ""}`}>
      <h2>{editingId ? "Edit product" : "Add a product"}</h2>
      <p className="portal-lede">Upload a product photo, set its price, and choose whether it appears in the shop.</p>
      <form className="portal-grid" onSubmit={save}>
        <div className="form-field"><label htmlFor="product-name">Product name</label><input id="product-name" name="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required /></div>
        <div className="form-field"><label htmlFor="product-slug">URL name</label><input id="product-slug" name="slug" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="signature-scent" required /></div>
        <div className="form-field"><label htmlFor="product-category">Type</label><select id="product-category" name="category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Product["category"] })}><option value="perfume">Perfume</option><option value="candle">Candle</option></select></div>
        <div className="form-field"><label htmlFor="product-audience">Perfume audience</label><select id="product-audience" name="audience" value={draft.audience} onChange={(e) => setDraft({ ...draft, audience: e.target.value as Product["audience"] })}><option value="him">Him</option><option value="her">Her</option><option value="unisex">Unisex</option><option value="all">All</option></select></div>
        <div className="form-field"><label htmlFor="product-family">Scent / collection line</label><input id="product-family" name="family" value={draft.family} onChange={(e) => setDraft({ ...draft, family: e.target.value })} /></div>
        <div className="form-field"><label htmlFor="product-volume">Bottle size (ml)</label><input id="product-volume" name="volume_ml" type="number" min="1" step="1" value={draft.volume_ml ?? ""} onChange={(e) => setDraft({ ...draft, volume_ml: e.target.value === "" ? null : Number(e.target.value) })} placeholder="e.g. 50" /></div>
        <div className="form-field"><label htmlFor="product-price">Price in INR (leave blank if coming soon)</label><input id="product-price" name="price" type="number" min="0" step="0.01" value={draft.price ?? ""} onChange={(e) => setDraft({ ...draft, price: e.target.value === "" ? null : Number(e.target.value) })} /></div>
        <div className="form-field"><label htmlFor="product-image">Product image (JPG, PNG, WebP, max 5 MB)</label><input id="product-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" />{draft.image_url ? <div className="product-image-preview"><img src={draft.image_url} alt={`Current ${draft.name || "product"} image`} /><span>Current image · choose another file to replace</span></div> : <span className="portal-meta">No product image yet. Choose a photo before saving to show one in the shop.</span>}</div>
        <div className="form-field"><label htmlFor="product-gallery">Additional product photos</label><input id="product-gallery" name="gallery_images" type="file" accept="image/jpeg,image/png,image/webp" multiple /><span className="portal-meta">Select more than one image to add a product gallery.</span></div>
        <div className="form-field"><label htmlFor="product-tone">Image card style</label><select id="product-tone" name="tone" value={draft.tone} onChange={(e) => setDraft({ ...draft, tone: e.target.value })}><option value="sand">Sand</option><option value="rose">Rose</option><option value="dark">Dark</option></select></div>
        <div className="form-field"><label htmlFor="product-order">Display order</label><input id="product-order" name="sort_order" type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></div>
        <div className="form-field"><label htmlFor="product-description">Description</label><textarea id="product-description" name="description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
        <div className="form-field"><label htmlFor="product-inspiration">Idea behind this fragrance</label><textarea id="product-inspiration" name="inspiration" value={draft.inspiration} onChange={(e) => setDraft({ ...draft, inspiration: e.target.value })} placeholder="The mood, place, or feeling that inspired it" /></div>
        <div className="form-field"><label htmlFor="product-notes-top">Top notes</label><input id="product-notes-top" name="notes_top" value={draft.notes_top} onChange={(e) => setDraft({ ...draft, notes_top: e.target.value })} placeholder="e.g. Bergamot, pear" /></div>
        <div className="form-field"><label htmlFor="product-notes-heart">Heart notes</label><input id="product-notes-heart" name="notes_heart" value={draft.notes_heart} onChange={(e) => setDraft({ ...draft, notes_heart: e.target.value })} placeholder="e.g. Rose, jasmine" /></div>
        <div className="form-field"><label htmlFor="product-notes-base">Base notes</label><input id="product-notes-base" name="notes_base" value={draft.notes_base} onChange={(e) => setDraft({ ...draft, notes_base: e.target.value })} placeholder="e.g. Cedar, musk" /></div>
        <input type="hidden" name="current_image_url" value={draft.image_url} /><input type="hidden" name="current_image_path" value={draft.image_path} />
        <label className="portal-check"><input type="checkbox" name="is_active" checked={draft.is_active} onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })} /> Show this product in the shop</label>
        <div className="portal-actions"><button className="portal-button" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add product"}</button>{editingId && <button className="portal-button portal-button-light" type="button" onClick={() => { setDraft(empty); setEditingId(null); }}>Cancel edit</button>}</div>
      </form>
      {message && <p className="portal-message" role="status">{message}</p>}
    </section>
    <section className="portal-card"><h2>Products ({products.length})</h2>{products.length === 0 ? <p className="portal-empty">No products yet. Add the first one above.</p> : <div className="portal-list">{products.map((product) => <article className="portal-row product-admin-row" key={product.id}>{product.image_url ? <img src={product.image_url} alt="" /> : <span className="product-admin-no-image">No photo</span>}<div className="product-admin-details"><div className="portal-actions" style={{ justifyContent: "space-between", marginTop: 0 }}><h3>{product.name}</h3><button className="portal-status product-visibility-toggle" type="button" aria-pressed={product.is_active} onClick={() => void toggleVisibility(product)}>{product.is_active ? "Visible" : "Hidden"}</button></div><p className="portal-meta">{product.category} · {product.audience} · {product.volume_ml ? `${product.volume_ml} ml · ` : ""}{product.price === null ? "Coming soon" : `₹${Number(product.price).toLocaleString("en-IN")}`}</p>{!!product.product_images?.length && <div className="product-gallery-admin">{product.product_images.map((image) => <div key={image.id}><img src={image.image_url} alt={image.alt_text} /><button type="button" aria-label={`Remove photo from ${product.name}`} onClick={() => removeGalleryImage(product.id, image.id, image.image_path)}>×</button></div>)}</div>}</div><button className="portal-button portal-button-light" type="button" onClick={() => edit(product)}>Edit</button></article>)}</div>}</section>
  </>;
}

