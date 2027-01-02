"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ModeSwitch } from "@/components/portal/Mode";

const NAV_ITEMS = [
  { href: "/simulations", label: "Simulations" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/resources", label: "Resources" },
  { href: "/about", label: "About" },
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile drawer whenever navigation occurs.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the drawer is open and close on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="FYNOU home">
        <BrandMark />
        <span>FYNOU</span>
      </Link>

      <nav className="nav-links" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="nav-mode">
        <ModeSwitch id="nav-mode" />
      </div>
      <Link className="nav-cta" href="/simulations">
        Explore physics
      </Link>

      <button
        type="button"
        className="nav-toggle"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "✕" : "☰"}
      </button>

      {open ? (
        <div className="mobile-nav" id="mobile-nav">
          <nav aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname.startsWith(item.href) ? "is-active" : ""}
                aria-current={pathname.startsWith(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mobile-nav-mode">
            <ModeSwitch id="mobile-mode" />
          </div>
          <Link className="button primary mobile-nav-cta" href="/simulations">
            Explore physics →
          </Link>
        </div>
      ) : null}
    </header>
  );
}
