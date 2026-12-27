import Link from "next/link";

export default function ResourcesPage() {
  return (
    <main className="content-page">
      <div className="eyebrow"><span /> For learners and teachers</div>
      <h1>Resources</h1>
      <div className="content-grid" style={{ marginTop: 40 }}>
        <article className="content-card"><h2>Student mode</h2><p>Explore freely, change variables, and compare what the stage shows with the live equation.</p><Link className="text-link" href="/simulations">Open simulations →</Link></article>
        <article className="content-card"><h2>Teacher mode</h2><p>Use the guided prompts to turn each simulation into a short classroom prediction task.</p></article>
        <article className="content-card"><h2>Chapter 1</h2><p>Rotational dynamics now includes 9 interactive experiments, all built around the textbook’s core relationships.</p></article>
      </div>
    </main>
  );
}
