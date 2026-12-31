import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BURUNZ | The Art of Fine Fragrance",
  description: "Discover distinctive BURUNZ fragrances, made for personal expression and lasting impressions.",
  openGraph: {
    title: "BURUNZ | The Art of Fine Fragrance",
    description: "Discover your signature fragrance with BURUNZ.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
