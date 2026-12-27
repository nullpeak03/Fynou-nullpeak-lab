import Link from "next/link";
import { CHAPTER_ONE } from "@/lib/simulations";

export default function SimulationsPage() {
  return (
    <main className="inner-page">
      <header className="page-header">
        <div className="eyebrow"><span /> Grade 12 · Mechanics</div>
        <h1>Rotational Dynamics</h1>
        <p>Chapter 1 · 9 interactive experiments</p>
      </header>
      <div className="simulation-grid">
        {CHAPTER_ONE.map((sim, index) => (
          <Link className="simulation-card" href={`/simulations/${sim.id}`} key={sim.id}>
            <div className={`card-preview preview-${sim.type}`}><div className="preview-grid" /><span className="preview-index">{String(index + 1).padStart(2, "0")}</span></div>
            <div className="card-body"><span className="simulation-id">{sim.id}</span><h3>{sim.title}</h3><p>{sim.summary}</p><div className="formula">{sim.formula}</div></div>
          </Link>
        ))}
      </div>
    </main>
  );
}
