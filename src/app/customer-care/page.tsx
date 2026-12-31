export default function CustomerCarePage() {
  return (
    <main className="category-page">
      <div className="announcement">BURUNZ / HERE WHEN YOU NEED US</div>
      <header className="site-header">
        <a className="bag-link" href="/" aria-label="Back to BURUNZ">Home</a>
        <a className="wordmark" href="/" aria-label="BURUNZ home">BURUNZ</a>
        <div className="header-actions">
          <a className="account-link bag-link" href="/login" aria-label="Customer account">Account</a>
        </div>
      </header>
      <section className="category-hero">
        <div className="category-copy">
          <p className="eyebrow">BURUNZ / CUSTOMER CARE</p>
          <h1>How can we help?</h1>
          <p className="category-description">For help with your BURUNZ account, order history or a support request, start here.</p>
          <a className="button button-dark" href="/account/support/new">Contact customer care <span aria-hidden="true">↗</span></a>
        </div>
        <div className="category-image">
          <img src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=1400&q=88" alt="A calm, welcoming space for customer care" />
          <div className="hero-image-shade" />
          <div className="hero-caption"><span>BURUNZ / CUSTOMER CARE</span><span>We are here to help.</span></div>
        </div>
      </section>
      <section className="category-note">
        <p className="eyebrow">A personal touch</p>
        <h2>Support, made simple.</h2>
        <p>Sign in to view your past orders or send a message to the BURUNZ support team.</p>
        <div className="portal-actions" style={{ justifyContent: "center" }}>
          <a className="button button-dark" href="/account">View my orders <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="/login">Sign in to your account</a>
        </div>
      </section>
      <footer className="site-footer">
        <div className="footer-top">
          <div><a className="footer-mark" href="/">BURUNZ</a><p>The art of fine fragrance.</p></div>
          <div className="footer-links"><a href="/">Home</a><a href="/philosophy">Our philosophy</a><a href="/account">My account</a></div>
          <a className="back-top" href="/">Back to BURUNZ ↗</a>
        </div>
        <div className="footer-bottom"><span>© 2026 BURUNZ. ALL RIGHTS RESERVED.</span><span>HERE WHEN YOU NEED US.</span></div>
      </footer>
    </main>
  );
}
