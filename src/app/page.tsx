"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const products = [
  {
    id: "noir",
    audience: "unisex",
    volume_ml: null as number | null, description: "", inspiration: "", notes_top: "", notes_heart: "", notes_base: "",
    name: "NOIR",
    family: "WOODY · AMBER · MYSTERY",
    price: 2499,
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=88",
    alt: "A sculptural fragrance bottle in warm light",
    tone: "sand",
  },
  {
    id: "eclat",
    audience: "her",
    volume_ml: null as number | null, description: "", inspiration: "", notes_top: "", notes_heart: "", notes_base: "",
    name: "ÉCLAT",
    family: "FLORAL · MUSK · ELEGANCE",
    price: 2299,
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=88",
    alt: "A luminous fragrance bottle",
    tone: "rose",
  },
  {
    id: "oud",
    audience: "him",
    volume_ml: null as number | null, description: "", inspiration: "", notes_top: "", notes_heart: "", notes_base: "",
    name: "OUD ROYAL",
    family: "OUD · SPICE · DEPTH",
    price: 2799,
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=88",
    alt: "A dark fragrance bottle with a rich finish",
    tone: "dark",
  },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export default function Home() {
  const [bag, setBag] = useState<Record<string, number>>({});
  const [bagLoaded, setBagLoaded] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [candlesVisible, setCandlesVisible] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState(products);
  const [catalogCandles, setCatalogCandles] = useState([
    { id: "candle-no-01", name: "CANDLE NO. 01", family: "BURUNZ CANDLE EDIT", image: "https://images.unsplash.com/photo-1757688525739-8d1e13daf44f?auto=format&fit=crop&fm=jpg&q=85&w=1400", alt: "A white candle in a clear glass jar", price: null as number | null },
    { id: "candle-no-02", name: "CANDLE NO. 02", family: "BURUNZ CANDLE EDIT", image: "https://images.unsplash.com/photo-1643717714079-b5c739c1e420?auto=format&fit=crop&fm=jpg&q=85&w=1400", alt: "A black candle on a white shelf", price: null as number | null },
  ]);
  const [brandImages, setBrandImages] = useState<Record<string, { image_url: string; alt_text: string }>>({});

  useEffect(() => {
    const saved = window.localStorage.getItem("burunz-theme");
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);
  useEffect(() => {
    try {
      const savedBag = JSON.parse(window.localStorage.getItem("burunz-bag") ?? "{}");
      if (savedBag && typeof savedBag === "object" && !Array.isArray(savedBag)) setBag(savedBag as Record<string, number>);
    } catch {
      window.localStorage.removeItem("burunz-bag");
    }
    setBagLoaded(true);
    if (new URLSearchParams(window.location.search).get("openBag") === "1") {
      setBagOpen(true);
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    }
  }, []);
  useEffect(() => {
    if (bagLoaded) window.localStorage.setItem("burunz-bag", JSON.stringify(bag));
  }, [bag, bagLoaded]);
  useEffect(() => {
    try {
      const supabase = createClient();
      void Promise.all([
        supabase.from("products").select("id,slug,name,family,audience,volume_ml,description,inspiration,notes_top,notes_heart,notes_base,price,image_url,tone").eq("category", "perfume").eq("is_active", true).order("sort_order"),
        supabase.from("products").select("id,slug,name,family,price,image_url,tone,is_active").eq("category", "candle").order("sort_order"),
        supabase.from("site_content_images").select("content_key,image_url,alt_text"),
      ]).then(([perfumeResult, candleResult, imagesResult]) => {
        if (perfumeResult.data?.length) setCatalogProducts(perfumeResult.data.map((item) => ({ id: item.slug, name: item.name, family: item.family, audience: item.audience, volume_ml: item.volume_ml, description: item.description, inspiration: item.inspiration, notes_top: item.notes_top, notes_heart: item.notes_heart, notes_base: item.notes_base, price: Number(item.price ?? 0), image: item.image_url, alt: `${item.name} by BURUNZ`, tone: item.tone })));
        if (candleResult.data) {
          const activeCandles = candleResult.data.filter((item) => item.is_active);
          setCatalogCandles(activeCandles.map((item) => ({ id: item.slug, name: item.name, family: item.family, image: item.image_url, alt: `${item.name} by BURUNZ`, price: item.price === null ? null : Number(item.price) })));
          setCandlesVisible(activeCandles.length > 0);
        }
        if (imagesResult.data?.length) setBrandImages(Object.fromEntries(imagesResult.data.map((item) => [item.content_key, { image_url: item.image_url, alt_text: item.alt_text }])));
      });
    } catch {
      // Keep the editorial fallback until Supabase is configured.
    }
  }, []);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".reveal-on-scroll"));
    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("burunz-theme", next);
  }
  const count = Object.values(bag).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = useMemo(
    () => catalogProducts.reduce((sum, product) => sum + product.price * (bag[product.id] ?? 0), 0),
    [bag, catalogProducts],
  );
  const audienceCards = [
    { label: "Him", href: "/products/perfumes/him", image: catalogProducts.find((product) => product.audience === "him")?.image ?? "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=88" },
    { label: "Her", href: "/products/perfumes/her", image: catalogProducts.find((product) => product.audience === "her")?.image ?? "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=88" },
    { label: "Unisex", href: "/products/perfumes/unisex", image: catalogProducts.find((product) => product.audience === "unisex")?.image ?? "https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=88" },
  ];

  function addToBag(id: string) {
    setBag((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setBagOpen(true);
  }

  function changeQuantity(id: string, amount: number) {
    setBag((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  return (
    <main>
      <div className="announcement">DISCOVER THE ART OF FINE FRAGRANCE</div>
      <header className="site-header">
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          <span /><span />
        </button>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <details className="perfume-menu">
            <summary>Perfumes</summary>
            <div className="gender-dropdown">
              <Link href="/products/perfumes/him" onClick={() => setMenuOpen(false)}>Him</Link>
              <Link href="/products/perfumes/her" onClick={() => setMenuOpen(false)}>Her</Link>
              <Link href="/products/perfumes/unisex" onClick={() => setMenuOpen(false)}>Unisex</Link>
            </div>
          </details>
          {candlesVisible && <Link href="/products/candles" onClick={() => setMenuOpen(false)}>Candles</Link>}
          <a href="/philosophy" onClick={() => setMenuOpen(false)}>Our philosophy</a>
          <a href="/customer-care" onClick={() => setMenuOpen(false)}>Customer care</a>
        </nav>
        <Link className="wordmark" href="/#home" onClick={() => setMenuOpen(false)} aria-label="BURUNZ home">BURUNZ</Link>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title="Switch theme">
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <Link className="account-link bag-link" href="/products/all" aria-label="Browse all products">All Products</Link>
          <a className="account-link bag-link" href="/login" aria-label="Customer account">Account</a>
          <button className="bag-link" onClick={() => setBagOpen(true)} aria-label={`Open shopping bag, ${count} items`}>
            Bag <span className="bag-count">{count}</span>
          </button>
        </div>
      </header>

      <section className="promo-ribbon" aria-label="BURUNZ news and offers">
        <Link className="promo-track" href="#new-arrivals" aria-label="Explore BURUNZ new arrivals and offers">
          <span>NEW ARRIVALS</span><i>✳</i><span>THE BURUNZ EDIT</span><i>✳</i><span>SPECIAL OFFERS / DETAILS COMING SOON</span><i>✳</i><span>NEW ARRIVALS</span><i>✳</i><span>THE BURUNZ EDIT</span><i>✳</i><span>SPECIAL OFFERS / DETAILS COMING SOON</span><i>✳</i>
        </Link>
      </section>
      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> The art of personal expression</p>
          <h1>A scent<br />beyond <em>ordinary.</em></h1>
          <p className="hero-intro">Fragrance is more than a scent. It is a memory, an emotion, and an identity that stays long after you leave.</p>
          <a className="button button-dark" href="#collection">Explore the collection <span aria-hidden="true">↗</span></a>
          <p className="hero-note">Considered scents. Lasting impressions.</p>
        </div>
        <div className="hero-image">
          <img src={brandImages["home-hero"]?.image_url ?? "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1600&q=90"} alt={brandImages["home-hero"]?.alt_text ?? "BURUNZ signature fragrance, captured in soft golden light"} />
          <span className="smoke smoke-one" aria-hidden="true" />
          <span className="smoke smoke-two" aria-hidden="true" />
          <span className="smoke smoke-three" aria-hidden="true" />
          <div className="hero-image-shade" />
          <div className="hero-caption"><span>01 / SIGNATURE COLLECTION</span><span>Discover your essence</span></div>
          <span className="hero-seal">B<br /><small>EST. IN SCENT</small></span>
        </div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">More than a fragrance</p>
        <h2>Elegance is not seen.<br /><em>It is remembered.</em></h2>
        <span className="manifesto-mark">✳</span>
      </section>

      <section className="arrival-feature reveal-on-scroll" id="new-arrivals">
        <div className="arrival-copy">
          <p className="eyebrow">New arrivals / BURUNZ signature edit</p>
          <h2>Meet the new<br /><em>BURUNZ edit.</em></h2>
          <p>Three distinctive scents. One unmistakable point of view. Find the fragrance that feels like yours.</p>
          <a className="button button-dark" href="#collection">Discover new arrivals <span aria-hidden="true">↗</span></a>
        </div>
        <div className="arrival-image">
          <img src={brandImages["new-arrivals"]?.image_url ?? "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1400&q=90"} alt={brandImages["new-arrivals"]?.alt_text ?? "A luminous BURUNZ signature fragrance"} loading="lazy" />
          <span className="arrival-stamp">NEW<br /><small>THE EDIT</small></span>
          <span className="smoke smoke-one" aria-hidden="true" />
          <span className="smoke smoke-two" aria-hidden="true" />
          <div className="hero-image-shade" />
          <div className="hero-caption"><span>BURUNZ / JUST ARRIVED</span><span>Find your signature.</span></div>
        </div>
      </section>
      <section className="collection section-wrap" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow">The perfume edit</p><h2>Find your expression.</h2></div>
          <p>Three points of view.<br />One unmistakable signature.</p>
        </div>
        <div className="audience-grid">
          {audienceCards.map((category, index) => <Link className="audience-tile" href={category.href} key={category.label}>
            <img src={category.image} alt={`${category.label} perfume collection by BURUNZ`} loading="lazy" />
            <span className="audience-index">0{index + 1} / PERFUME</span>
            <span className="audience-tile-copy"><strong>{category.label}</strong><small>Discover the edit <i aria-hidden="true">↗</i></small></span>
          </Link>)}
        </div>
        <div className="section-heading featured-heading">
          <div><p className="eyebrow">Selected for you</p><h2>The BURUNZ signatures.</h2></div>
          <p>Meet the fragrances<br />that make a lasting impression.</p>
        </div>
        <div className="product-grid">
          {catalogProducts.map((product, index) => (
            <article className="product-card reveal-on-scroll" key={product.id}>
              <Link href={`/products/item/${product.id}`} className={`product-image ${product.tone}`} aria-label={`Discover ${product.name}`}>
                {product.image ? <img src={product.image} alt={product.alt} loading="lazy" /> : <span className="product-image-placeholder"><span>BURUNZ</span><small>Product image coming soon</small></span>}
                <span className="product-index">0{index + 1}</span>
                <span className="image-arrow" aria-hidden="true">↗</span>
              </Link>
              <div className="product-info">
                <div><h3><Link className="product-title-link" href={`/products/item/${product.id}`}>{product.name}</Link></h3><p>{product.family}</p></div>
                <span className="product-price">{money(product.price)}</span>
              </div>
              {(product.volume_ml || product.description || product.notes_top || product.notes_heart || product.notes_base || product.inspiration) && <div className="home-product-details">
                <p className="product-spec-line">{product.audience}{product.volume_ml ? ` · ${product.volume_ml} ml` : ""}</p>
                {product.description && <p>{product.description}</p>}
                {(product.notes_top || product.notes_heart || product.notes_base) && <p><b>Notes:</b> {[product.notes_top, product.notes_heart, product.notes_base].filter(Boolean).join(" · ")}</p>}
                {product.inspiration && <p><b>Inspired by:</b> {product.inspiration}</p>}
              </div>}
              <button className="add-button" onClick={() => addToBag(product.id)}>
                Add to bag <span aria-hidden="true">+</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {candlesVisible && <section className="candle-preview section-wrap reveal-on-scroll" id="candles">
        <div className="section-heading">
          <div><p className="eyebrow">Coming soon / The candle edit</p><h2>A softer kind of signature.</h2></div>
          <p>Meet the first BURUNZ candle previews.</p>
        </div>
        <div className="product-grid candle-grid">
          {catalogCandles.slice(0, 2).map((candle) => <article className="product-card reveal-on-scroll" key={candle.id}>
            <Link href={`/products/item/${candle.id}`} className="product-image candle-image" aria-label={`Discover ${candle.name}`}><img src={candle.image} alt={candle.alt} loading="lazy" /><span className="product-index">{candle.price === null ? "COMING SOON" : "BURUNZ CANDLE"}</span></Link>
            <div className="product-info"><div><h3><Link className="product-title-link" href={`/products/item/${candle.id}`}>{candle.name}</Link></h3><p>{candle.family}</p></div><span className="product-price">{candle.price === null ? "Coming soon" : money(candle.price)}</span></div>
          </article>)}
        </div>
        <Link className="text-link" href="/products/candles">Explore candles <span aria-hidden="true">↗</span></Link>
      </section>}
      <section className="story" id="story">
        <div className="story-image">
          <img src={brandImages.philosophy?.image_url ?? "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=1200&q=88"} alt={brandImages.philosophy?.alt_text ?? "A quiet, warmly lit space that inspires the BURUNZ fragrance collection"} loading="lazy" />
          <span>THE BURUNZ PHILOSOPHY</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">A little of you, in every note</p>
          <h2>Created for those who believe <em>details define everything.</em></h2>
          <p>At BURUNZ, every fragrance begins with a feeling. A study in individuality, character and timeless sophistication, made to become part of your story.</p>
          <a className="text-link" href="#collection">Meet your fragrance <span aria-hidden="true">↗</span></a>
          <span className="story-number">B<span> / 03</span></span>
        </div>
      </section>

      <section className="closing">
        <p className="eyebrow">Leave a little wonder behind</p>
        <h2>Your presence,<br /><em>beautifully remembered.</em></h2>
        <a className="button button-light" href="#collection">Discover BURUNZ <span aria-hidden="true">↗</span></a>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-top">
          <div><a className="footer-mark" href="#home">BURUNZ</a><p>The art of fine fragrance.</p></div>
          <div className="footer-links"><a href="#collection">Collection</a><a href="/philosophy">Our philosophy</a><a href="#home">Back to BURUNZ</a></div>
          <a className="back-top" href="#home">Back to top ↑</a>
        </div>
        <div className="footer-bottom"><span>© 2026 BURUNZ. ALL RIGHTS RESERVED.</span><span>FRAGRANCE, CONSIDERED.</span></div>
      </footer>

      {bagOpen && <div className="drawer-backdrop" onClick={() => setBagOpen(false)} role="presentation">
        <aside className="bag-drawer" onClick={(event) => event.stopPropagation()} aria-label="Shopping bag" aria-modal="true" role="dialog">
          <div className="drawer-heading"><div><p className="eyebrow">Your selection</p><h2>The bag <span>({count})</span></h2></div><button className="close-drawer" onClick={() => setBagOpen(false)} aria-label="Close shopping bag">×</button></div>
          {count === 0 ? <div className="empty-bag"><span>✳</span><p>Your bag is waiting for a little wonder.</p><button className="button button-dark" onClick={() => setBagOpen(false)}>Explore fragrances</button></div> : <>
            <div className="bag-items">{catalogProducts.filter((product) => bag[product.id]).map((product) => <div className="bag-item" key={product.id}>
              <img src={product.image} alt="" /><div className="bag-item-detail"><h3>{product.name}</h3><p>{product.family}</p><div className="quantity-control"><button onClick={() => changeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button><span>{bag[product.id]}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}>+</button></div></div><span className="bag-item-price">{money(product.price * (bag[product.id] ?? 0))}</span>
            </div>)}</div>
            <div className="bag-summary"><p><span>Subtotal</span><strong>{money(subtotal)}</strong></p><small>Shipping and any applicable taxes are calculated at checkout.</small><button className="button button-dark checkout-button" onClick={() => setBagOpen(false)}>Continue exploring <span aria-hidden="true">↗</span></button><small className="demo-note">This preview bag does not place an order.</small></div>
          </>}
        </aside>
      </div>}
    </main>
  );
}

