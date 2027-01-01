import type { Metadata } from "next";
import Link from "next/link";
import SwRegister from "@/components/SwRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "FYNOU — Rotational Dynamics",
  description: "Interactive, curriculum-mapped physics simulations for Grade 12 Physics.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/" aria-label="FYNOU home">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span>FYNOU</span>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            <Link href="/simulations">Simulations</Link>
            <Link href="/curriculum">Curriculum</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/about">About</Link>
          </nav>
          <Link className="nav-cta" href="/simulations">Explore physics</Link>
        </header>
        {children}
        <footer className="footer">
          <Link className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>FYNOU</span></Link>
          <p>Interactive physics for curious minds.</p>
          <nav aria-label="Footer navigation">
            <Link href="/about">About</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </footer>
        <SwRegister />
      </body>
    </html>
  );
}
