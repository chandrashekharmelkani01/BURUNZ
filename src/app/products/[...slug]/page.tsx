import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { CategoryProducts } from "./category-products";
import { ProductDetail } from "./product-detail";

type CategoryPage = {
  title: string;
  eyebrow: string;
  description: string;
  note: string;
  image: string;
  imageAlt: string;
  buttonText: string;
  buttonHref: string;
};

const categories: Record<string, CategoryPage> = {
  all: {
    title: "All Products",
    eyebrow: "The complete BURUNZ edit",
    description: "Explore every BURUNZ fragrance and the candle collection, all in one place.",
    note: "Find the fragrance or ritual that feels like yours.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1500&q=88",
    imageAlt: "A luminous fragrance bottle from the BURUNZ collection",
    buttonText: "Browse the edit",
    buttonHref: "#all-products",
  },
  candles: {
    title: "Candles",
    eyebrow: "The candle edit",
    description: "A quiet ritual, created to bring the BURUNZ mood into every room.",
    note: "Our candle collection is being prepared. Please check back soon.",
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=1500&q=88",
    imageAlt: "A candle glowing in a calm, softly lit space",
    buttonText: "Back to BURUNZ",
    buttonHref: "/",
  },
  "perfumes/him": {
    title: "Perfumes for Him",
    eyebrow: "Perfumes / Him",
    description: "A fragrance edit with character and presence.",
    note: "Explore the current BURUNZ fragrances while this dedicated edit is being curated.",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1500&q=88",
    imageAlt: "A dark fragrance bottle with a rich finish",
    buttonText: "Explore fragrances",
    buttonHref: "/#collection",
  },
  "perfumes/her": {
    title: "Perfumes for Her",
    eyebrow: "Perfumes / Her",
    description: "A considered fragrance edit, made for personal expression.",
    note: "Explore the current BURUNZ fragrances while this dedicated edit is being curated.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1500&q=88",
    imageAlt: "A luminous fragrance bottle",
    buttonText: "Explore fragrances",
    buttonHref: "/#collection",
  },
  "perfumes/unisex": {
    title: "Unisex Perfumes",
    eyebrow: "Perfumes / Unisex",
    description: "Distinctive scents, made to be worn your way.",
    note: "Explore the current BURUNZ fragrances while this dedicated edit is being curated.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=1500&q=88",
    imageAlt: "A sculptural fragrance bottle in warm light",
    buttonText: "Explore fragrances",
    buttonHref: "/#collection",
  },
};

export function generateStaticParams() {
  return [
    { slug: ["all"] },
    { slug: ["candles"] },
    { slug: ["perfumes", "him"] },
    { slug: ["perfumes", "her"] },
    { slug: ["perfumes", "unisex"] },
  ];
}
export default function ProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return <Suspense fallback={<main className="category-page"><div className="announcement">DISCOVER THE ART OF FINE FRAGRANCE</div><section className="category-note"><p className="eyebrow">BURUNZ / THE EDIT</p><h2>Preparing your collection…</h2></section></main>}><ResolvedProductPage params={params} /></Suspense>;
}

async function ResolvedProductPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  if (slug.length === 2 && slug[0] === "item") return <ProductDetail slug={slug[1]} />;
  const category = categories[slug.join("/")];

  if (!category) notFound();

  return (
    <main className="category-page">
      <div className="announcement">DISCOVER THE ART OF FINE FRAGRANCE</div>
      <header className="site-header">
        <a className="bag-link" href="/" aria-label="Back to BURUNZ">Home</a>
        <a className="wordmark" href="/" aria-label="BURUNZ home">BURUNZ</a>
        <div className="header-actions">
          <Link className="account-link bag-link" href="/products/all" aria-label="Browse all products">All Products</Link>
          <a className="account-link bag-link" href="/login" aria-label="Customer account">Account</a>
          <Link className="account-link bag-link" href="/?openBag=1#home" aria-label="Open shopping bag">Bag</Link>
        </div>
      </header>
      <section className="category-hero">
        <div className="category-copy">
          <p className="eyebrow">{category.eyebrow}</p>
          <h1>{category.title}</h1>
          <p className="category-description">{category.description}</p>
          <a className="button button-dark" href={category.buttonHref}>{category.buttonText} <span aria-hidden="true">↗</span></a>
        </div>
        <div className="category-image">
          <img src={category.image} alt={category.imageAlt} />
          <div className="hero-image-shade" />
          <div className="hero-caption"><span>BURUNZ / OUR PRODUCTS</span><span>{category.title}</span></div>
        </div>
      </section>
      <div id={slug[0] === "all" ? "all-products" : undefined}><CategoryProducts slug={slug} /></div>
      <section className="category-note">
        <p className="eyebrow">The BURUNZ edit</p>
        <h2>{category.title}</h2>
        <p>{category.note}</p>
      </section>
      <footer className="site-footer">
        <div className="footer-top">
          <div><a className="footer-mark" href="/">BURUNZ</a><p>The art of fine fragrance.</p></div>
          <div className="footer-links"><a href="/">Home</a><a href="/philosophy">Our philosophy</a><a href="/login">Account</a></div>
          <a className="back-top" href="/">Back to BURUNZ ↗</a>
        </div>
        <div className="footer-bottom"><span>© 2026 BURUNZ. ALL RIGHTS RESERVED.</span><span>FRAGRANCE, CONSIDERED.</span></div>
      </footer>
    </main>
  );
}

