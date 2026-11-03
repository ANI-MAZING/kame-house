import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { portfolio } from "@/lib/portfolio";
import "./globals.css";

export const metadata: Metadata = {
  title: `${portfolio.name} — Tiny Planet Portfolio`,
  description:
    "Explore a miniature 3D world. Fly a little ship between the studio, projects, journal, and observatory.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: portfolio.paper,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
