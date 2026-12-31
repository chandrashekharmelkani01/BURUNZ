"use client";
import { useState } from "react";
const products = [
 {id:1,name:"No. 01 — Santal",type:"Woody · Warm · Intimate",price:2499,size:"50 ml",image:"https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85",tag:"BESTSELLER"},
 {id:2,name:"No. 02 — Éclat",type:"Floral · Fresh · Radiant",price:2299,size:"50 ml",image:"https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85",tag:"NEW"},
 {id:3,name:"No. 03 — Oud",type:"Amber · Smoky · Deep",price:2799,size:"50 ml",image:"https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85",tag:"SIGNATURE"},
];
export default function Home(){
 const [bag,setBag]=useState<number[]>([]);
 const [menu,setMenu]=useState(false);
 const add=(id:number)=>setBag(v=>[...v,id]);
 return <main>
  <div className="announcement">A little luxury, delivered to your door · Complimentary shipping over ₹2,999</div>
  <header className="header"><button className="mobileMenu" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">☰</button><a className="wordmark" href="#">BRUNZ<span>®</span></a><nav className={menu?"nav open":"nav"}><a href="#shop">SHOP</a><a href="#story">OUR STORY</a><a href="#notes">THE BRUNZ EDIT</a></nav><a className="bag" href="#shop">BAG ({bag.length})</a></header>
  <section className="hero"><div className="heroImage"/><div className="heroContent"><p className="eyebrow">THE ART OF BEING REMEMBERED</p><h1>Leave a little<br/><i>mystery.</i></h1><p className="heroCopy">Fragrance is more than a scent. It is the feeling that stays long after you leave.</p><a className="button dark" href="#shop">DISCOVER THE COLLECTION <span>↗</span></a></div><div className="heroIndex">01 / THE SIGNATURE COLLECTION</div></section>
  <section className="intro" id="story"><p className="eyebrow">A SCENT IS A SIGNATURE</p><h2>Made to be felt.<br/><i>Made to be remembered.</i></h2><p>BRUNZ is an expression of individuality — thoughtful fragrances for the moments, moods and memories that make you, you.</p></section>
  <section className="shop" id="shop"><div className="sectionHead"><div><p className="eyebrow">FIND YOUR NOTE</p><h2>The collection<span>.</span></h2></div><p>Three ways to make an entrance.<br/>One unmistakable impression.</p></div><div className="products">{products.map(p=><article className="product" key={p.id}><div className="productImage"><img src={p.image} alt={p.name}/><span className="tag">{p.tag}</span><button className="quickAdd" onClick={()=>add(p.id)}>ADD TO BAG +</button></div><div className="productInfo"><div><h3>{p.name}</h3><p>{p.type}</p></div><strong>₹{p.price.toLocaleString("en-IN")}</strong></div><p className="size">{p.size} · Eau de Parfum</p></article>)}</div></section>
  <section className="quote" id="notes"><p className="eyebrow">A NOTE FROM BRUNZ</p><h2>“Your presence should<br/>say it before you do.”</h2><span>THE BRUNZ PHILOSOPHY</span></section>
  <section className="storyBand"><div className="storyPhoto"/><div className="storyText"><p className="eyebrow">LESS, BUT MORE MEANINGFUL</p><h2>Not just what<br/><i>you wear.</i></h2><p>We believe the best fragrances become part of your story. Discover compositions designed to feel personal, effortless and entirely your own.</p><a href="#shop" className="textLink">EXPLORE BRUNZ ↗</a></div></section>
  <footer><div className="footerTop"><a className="wordmark" href="#">BRUNZ<span>®</span></a><p>Fragrance, considered.</p><a href="mailto:hello@brunz.in">SAY HELLO ↗</a></div><div className="footerBottom"><span>© 2026 BRUNZ. ALL RIGHTS RESERVED.</span><span>INSTAGRAM　 ·　 CONTACT　 ·　 SHIPPING & RETURNS</span></div></footer>
 </main>
}
