import type { Metadata, Viewport } from "next";
import Link from "next/link";
import SwRegister from "@/components/SwRegister";
import SiteHeader from "@/components/SiteHeader";
import { ModeProvider } from "@/components/portal/Mode";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fynou-nullpeak-lab.vercel.app";
const TITLE = "FYNOU — Grade 12 Physics Simulations";
const DESCRIPTION =
  "Curriculum-mapped, PhET-style interactive physics simulations for NEB Grade 12 (Nepal). Change variables, watch the physics respond, and learn by doing.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · FYNOU" },
  description: DESCRIPTION,
  applicationName: "FYNOU",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "FYNOU",
    url: SITE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FYNOU — interactive Grade 12 Physics simulations" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07111f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ModeProvider>
        <SiteHeader />
        {children}
        <footer className="footer">
          <Link className="brand footer-brand" href="/" aria-label="FYNOU home">
            <span className="brand-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>FYNOU</span>
          </Link>
          <p>Interactive physics for curious minds.</p>
          <nav aria-label="Footer navigation">
            <Link href="/simulations">Simulations</Link>
            <Link href="/curriculum">Curriculum</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </footer>
        <SwRegister />
        </ModeProvider>
      </body>
    </html>
  );
}
