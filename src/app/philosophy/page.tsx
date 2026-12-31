"use client";

import { useEffect, useState } from "react";

export default function Philosophy() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("burunz-theme");
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("burunz-theme", next);
  }

  return (
    <main>
      <div className="announcement">DISCOVER THE ART OF FINE FRAGRANCE</div>
      <header className="site-header">
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          <span /><span />
        </button>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <details className="product-menu">
            <summary>Our Products <span aria-hidden="true">⌄</span></summary>
            <div className="product-dropdown">
              <a href="/products/candles" onClick={() => setMenuOpen(false)}>Candles</a>
              <details className="perfume-menu">
                <summary>Perfumes <span aria-hidden="true">›</span></summary>
                <div className="gender-dropdown">
                  <a href="/products/perfumes/him" onClick={() => setMenuOpen(false)}>Him</a>
                  <a href="/products/perfumes/her" onClick={() => setMenuOpen(false)}>Her</a>
                  <a href="/products/perfumes/unisex" onClick={() => setMenuOpen(false)}>Unisex</a>
                </div>
              </details>
            </div>
          </details>
          <a href="/philosophy" aria-current="page" onClick={() => setMenuOpen(false)}>Our philosophy</a>
          <a href="/customer-care" onClick={() => setMenuOpen(false)}>Customer care</a>
        </nav>
        <a className="wordmark" href="/" aria-label="BURUNZ home">BURUNZ</a>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title="Switch theme">
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <a className="account-link bag-link" href="/login" aria-label="Customer account">Account</a>
          <a className="bag-link" href="/#collection">Collection</a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> The BURUNZ philosophy</p>
          <h1>Details define <em>everything.</em></h1>
          <p className="hero-intro">At BURUNZ, every fragrance begins with a feeling. A story of individuality, character and timeless sophistication, made to become part of yours.</p>
          <a className="button button-dark" href="/#collection">Discover our products <span aria-hidden="true">↗</span></a>
          <p className="hero-note">A little of you, in every note.</p>
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=1500&q=88" alt="A warmly lit space inspiring the BURUNZ fragrance collection" />
          <span className="smoke smoke-one" aria-hidden="true" />
          <span className="smoke smoke-two" aria-hidden="true" />
          <span className="smoke smoke-three" aria-hidden="true" />
          <div className="hero-image-shade" />
          <div className="hero-caption"><span>THE BURUNZ PHILOSOPHY</span><span>Make it memorable.</span></div>
        </div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">More than a fragrance</p>
        <h2>It is a memory, an emotion,<br /><em>an identity that stays.</em></h2>
        <span className="manifesto-mark" aria-hidden="true">✳</span>
      </section>

      <section className="story">
        <div className="story-image">
          <img src="https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?w=1200&q=88" alt="A close detail of an elegant fragrance bottle" loading="lazy" />
          <span>PERSONAL EXPRESSION</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">The feeling behind the fragrance</p>
          <h2>Made to become part of <em>your story.</em></h2>
          <p>Fragrance is more than a scent. It can hold a memory, mark a moment and say something about the person wearing it. BURUNZ celebrates that personal expression with distinctive scents and considered detail.</p>
          <a className="text-link" href="/#collection">Explore the collection <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="closing">
        <p className="eyebrow">BURUNZ</p>
        <h2>Elegance is not seen.<br /><em>It is remembered.</em></h2>
        <a className="button button-light" href="/#collection">Explore the collection <span aria-hidden="true">↗</span></a>
      </section>

      <footer className="site-footer">
        <div className="footer-top">
          <div><a className="footer-mark" href="/">BURUNZ</a><p>The art of fine fragrance.</p></div>
          <nav className="footer-links" aria-label="Footer"><a href="/#collection">Collection</a><a href="/philosophy" aria-current="page">Our philosophy</a><a href="/">Home</a></nav>
          <a className="back-top" href="#">Back to top ↑</a>
        </div>
        <div className="footer-bottom"><span>© 2026 BURUNZ. ALL RIGHTS RESERVED.</span><a href="https://unsplash.com/license" target="_blank" rel="noreferrer">IMAGE PHOTOGRAPHY: UNSPLASH</a><span>FRAGRANCE, CONSIDERED.</span></div>
      </footer>
    </main>
  );
}
