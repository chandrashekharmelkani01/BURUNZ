import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "BRUNZ — Fragrance, considered.", description: "Discover considered fragrances by BRUNZ. Modern scent, made memorable." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
