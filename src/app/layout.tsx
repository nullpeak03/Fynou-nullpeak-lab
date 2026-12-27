import type { Metadata } from "next";
import Link from "next/link";
import SwRegister from "@/components/SwRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "FYNOU — Grade 12 Physics Simulations",
  description:
    "Curriculum-mapped interactive simulations for NEB Grade 12 Physics (Nepal): manipulate variables, watch formulas live.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SwRegister />
        <header className="site-header">
          <Link className="brand" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={30} height={30} />
            <span>FYNOU</span>
          </Link>
          <span className="phase-tag">Grade 12 Physics · Phase 1 prototypes</span>
        </header>
        {children}
        <footer>FYNOU — interactive simulations mapped to the NEB Grade 12 Physics syllabus. Works offline after first visit.</footer>
      </body>
    </html>
  );
}
