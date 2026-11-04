import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { portfolio } from "@/lib/portfolio";
import "./globals.css";

export const metadata: Metadata = {
  title: `${portfolio.name} — Earth Portfolio`,
  description:
    "A little world. A big adventure. Explore Aniruddha Gharat’s Dragon Ball inspired portfolio with Kid Goku riding Nimbus.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: portfolio.paper,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}<Analytics /></body>
    </html>
  );
}
