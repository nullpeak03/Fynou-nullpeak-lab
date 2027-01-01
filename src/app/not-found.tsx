import Link from "next/link";

export default function NotFound() {
  return (
    <main className="inner-page" style={{ textAlign: "center", paddingTop: 90, paddingBottom: 90 }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}>
        <span /> Error 404
      </div>
      <h1 style={{ fontSize: "clamp(40px,7vw,72px)", letterSpacing: "-.04em", margin: "14px 0" }}>
        This page drifted off-axis.
      </h1>
      <p style={{ color: "#5d6f82", maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.7 }}>
        The simulation or page you requested does not exist (or the subtopic is still being built).
        Chapter 1 — Rotational Dynamics is complete.
      </p>
      <div className="hero-actions" style={{ justifyContent: "center" }}>
        <Link className="button primary" href="/simulations">Open Chapter 1</Link>
        <Link className="button secondary" href="/">Back home</Link>
      </div>
    </main>
  );
}
