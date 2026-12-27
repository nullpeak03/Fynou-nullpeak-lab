import Link from "next/link";
import { CURRICULUM, TOTAL_SIMULATIONS, simHref } from "@/lib/curriculum";

export default function HomePage() {
  const chapterCount = CURRICULUM.units.reduce((s, u) => s + u.chapters.length, 0);

  return (
    <main>
      <section className="hero">
        <h1>LEARN BY TOUCHING PHYSICS</h1>
        <p>
          {CURRICULUM.class} {CURRICULUM.subject} simulations mapped exactly to your
          textbook subtopics. Drag, slide, and toggle variables — and watch the
          formulas update live. No login; visited simulations work offline.
        </p>
        <div className="stats">
          <span className="stat"><b>{CURRICULUM.units.length}</b> units</span>
          <span className="stat"><b>{chapterCount}</b> chapters</span>
          <span className="stat"><b>{TOTAL_SIMULATIONS}</b> simulations planned</span>
        </div>
        <p className="hint">
          Phase 1 prototypes are live at subtopics 1.1.1 (Relation between linear
          and angular kinematics) and 1.7.3 (Conservation of angular momentum, 3D).
          Remaining Unit One simulations arrive in Phase 2.
        </p>
      </section>

      <nav className="tree" aria-label="Curriculum navigation tree">
        <h2>Grade 12 Physics — curriculum tree</h2>
        {CURRICULUM.units.map((unit) => (
          <details className="unit" key={unit.id} open={unit.number === 1}>
            <summary>
              Unit {unit.number}: {unit.title}
            </summary>
            {unit.chapters.map((chapter) => (
              <details className="chapter" key={chapter.id} open={unit.number === 1 && chapter.number === 1}>
                <summary>
                  Chapter {chapter.number}: {chapter.title}
                </summary>
                <ul className="entry-list">
                  {chapter.entries.map((entry) =>
                    entry.simulation ? (
                      <li key={entry.number}>
                        <span className="entry-num">{entry.number}</span>
                        <Link href={simHref(unit, chapter, entry)}>{entry.title}</Link>
                      </li>
                    ) : (
                      <li className="entry-section" key={entry.number}>
                        {entry.number} · {entry.title}
                      </li>
                    ),
                  )}
                </ul>
              </details>
            ))}
          </details>
        ))}
      </nav>
    </main>
  );
}
