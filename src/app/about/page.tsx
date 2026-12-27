export default function AboutPage() {
  return (
    <main className="content-page">
      <div className="eyebrow"><span /> About FYNOU</div>
      <h1>See the physics.<br />Keep the formula.</h1>
      <div className="content-grid" style={{ marginTop: 40 }}>
        <article className="content-card"><h2>Curriculum first</h2><p>Every experiment maps to a specific NEB Grade 12 topic so study and exploration stay connected.</p></article>
        <article className="content-card"><h2>Experiment first</h2><p>Direct controls, visible motion, live measurements, and short explanations make relationships easier to notice.</p></article>
        <article className="content-card"><h2>Original build</h2><p>FYNOU is inspired by the interaction quality of educational labs, not a copy or embed of an existing simulation.</p></article>
      </div>
    </main>
  );
}
