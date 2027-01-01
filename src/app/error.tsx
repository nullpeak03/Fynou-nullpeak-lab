"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface the error in the browser console; no external service in V1.
    console.error("FYNOU route error:", error);
  }, [error]);

  return (
    <main className="inner-page" style={{ textAlign: "center", paddingTop: 90, paddingBottom: 90 }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}>
        <span /> Something went wrong
      </div>
      <h1 style={{ fontSize: "clamp(32px,6vw,56px)", letterSpacing: "-.04em", margin: "14px 0" }}>
        The experiment hit an error.
      </h1>
      <p style={{ color: "#5d6f82", maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.7 }}>
        Try resetting the simulation. If the problem persists, reload the page — your parameters are
        encoded in the URL and can be restored by reloading.
      </p>
      <div className="hero-actions" style={{ justifyContent: "center" }}>
        <button type="button" className="button primary" onClick={reset}>Try again</button>
        <a className="button secondary" href="/simulations">Back to simulations</a>
      </div>
    </main>
  );
}
