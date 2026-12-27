import Link from "next/link";
import { CHAPTER_ONE } from "@/lib/simulations";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> Grade 12 Physics · Nepal</div>
          <h1>Physics you can <em>see</em>, touch, and understand.</h1>
          <p>Explore every relationship through clear, curriculum-mapped experiments. Change a variable. Watch the physics respond. Build intuition for yourself.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/simulations/1.1.1">Start Chapter 1 <span>→</span></Link>
            <Link className="button secondary" href="/curriculum">View curriculum</Link>
          </div>
          <div className="hero-proof"><b>9</b> live Chapter 1 simulations <span /><b>186</b> planned across Grade 12</div>
        </div>
        <div className="hero-visual" aria-label="Rotating mass experiment preview">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <div className="rotor"><div className="arm" /><span className="mass mass-a" /><span className="mass mass-b" /><i /></div>
          <div className="vector vector-v"><b>v</b><span /></div>
          <div className="vector vector-a"><b>α</b><span /></div>
          <div className="glass-card formula-card"><span>Live equation</span><strong>τ = Iα</strong></div>
          <div className="glass-card value-card"><span>Angular velocity</span><strong>4.20 <small>rad/s</small></strong></div>
        </div>
      </section>

      <section className="chapter-section">
        <div className="section-heading">
          <div><div className="eyebrow"><span /> Now exploring</div><h2>Rotational Dynamics</h2></div>
          <Link href="/simulations" className="text-link">View all simulations <b>→</b></Link>
        </div>
        <div className="simulation-grid">
          {CHAPTER_ONE.map((sim, index) => (
            <Link className="simulation-card" href={`/simulations/${sim.id}`} key={sim.id}>
              <div className={`card-preview preview-${sim.type}`}>
                <div className="preview-grid" />
                {sim.type === "conservation" ? <><div className="mini-chair" /><div className="mini-arm left" /><div className="mini-arm right" /><i className="mini-weight wa" /><i className="mini-weight wb" /></> :
                 sim.type === "rod" ? <><div className="mini-rod" /><div className="mini-pivot" /></> :
                 sim.type === "gyration" ? <><div className="mini-circle" /><div className="mini-radius" /><i className="mini-mass" /></> :
                 sim.type === "momentum" || sim.type === "torque-change" ? <><div className="mini-wheel" /><i className="mini-arrow" /></> :
                 sim.type === "power" ? <><div className="mini-wheel" /><i className="mini-force" /></> :
                 sim.type === "energy" ? <><div className="mini-wheel" /><div className="energy-bars"><i /><i /><i /></div></> :
                 <><div className="mini-disc" /><i className="mini-point" /><i className="mini-vector" /></>}
                <span className="preview-index">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="card-body"><span className="simulation-id">{sim.id}</span><h3>{sim.title}</h3><p>{sim.summary}</p><div className="formula">{sim.formula}</div></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="method-section">
        <div><div className="eyebrow"><span /> Learn by doing</div><h2>One experiment.<br />Three ways to learn.</h2></div>
        <div className="method-grid">
          <article><span>01</span><h3>Explore</h3><p>Move controls and see every relationship respond instantly.</p></article>
          <article><span>02</span><h3>Explain</h3><p>Follow the equation with live values and clearly labelled quantities.</p></article>
          <article><span>03</span><h3>Check</h3><p>Test a prediction with short, curriculum-aligned guided questions.</p></article>
        </div>
      </section>
    </main>
  );
}
