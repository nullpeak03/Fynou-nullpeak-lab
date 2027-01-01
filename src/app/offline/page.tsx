import Link from "next/link";

export const metadata = { title: "Offline · FYNOU" };

export default function OfflinePage() {
  return (
    <main className="inner-page" style={{ textAlign: "center", paddingTop: 90, paddingBottom: 90 }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}>
        <span /> Offline
      </div>
      <h1 style={{ fontSize: "clamp(36px,6vw,60px)", letterSpacing: "-.04em", margin: "14px 0" }}>
        You are offline.
      </h1>
      <p style={{ color: "#5d6f82", maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.7 }}>
        Simulations you have already visited are cached and should still open from their links.
        New chapters and pages need an internet connection to load the first time.
      </p>
      <Link className="button primary" href="/simulations">Go to cached simulations</Link>
    </main>
  );
}
