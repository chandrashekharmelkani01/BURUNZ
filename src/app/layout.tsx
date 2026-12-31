import type { Metadata } from "next";
import "./globals.css";
import { VisitTracker } from "./visit-tracker";

export const metadata: Metadata = {
  title: "BURUNZ",
  description: "Discover distinctive BURUNZ fragrances, made for personal expression and lasting impressions.",
  openGraph: {
    title: "BURUNZ",
    description: "Discover your signature fragrance with BURUNZ.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><VisitTracker />{children}</body>
    </html>
  );
}

