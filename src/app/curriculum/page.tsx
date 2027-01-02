import type { Metadata } from "next";
import Link from "next/link";
import { CURRICULUM, isLiveSimulation, chapterSimulationCount } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: "Curriculum · Grade 12 Physics",
  description:
    "The full NEB Grade 12 Physics taxonomy: 5 units, 25 chapters and 186 curriculum-mapped simulations. Chapter 1 Rotational Dynamics is live.",
};

export default function CurriculumPage() {
  const totalSims = CURRICULUM.units.reduce(
    (sum, u) => sum + u.chapters.reduce((s, c) => s + chapterSimulationCount(c), 0),
    0,
  );

  return (
    <main className="inner-page">
      <header className="page-header">
        <div className="eyebrow"><span /> NEB Grade 12 Physics · Curriculum map</div>
        <h1>Curriculum</h1>
        <p>
          The complete Class 12 Physics tree — {CURRICULUM.units.length} units, 25 chapters and{" "}
          {totalSims} subtopic simulations. <strong>Chapter 1 · Rotational Dynamics is live now</strong>;
          the remaining chapters are shown as the build roadmap.
        </p>
      </header>

      <div className="curriculum-tree">
        {CURRICULUM.units.map((unit) => (
          <section className="cur-unit" key={unit.id} id={`unit-${unit.number}`}>
            <div className="cur-unit-head">
              <span className="cur-unit-num">{unit.number}</span>
              <h2>
                Unit {unit.number}: {unit.title}
              </h2>
              <span className="cur-unit-meta">
                {unit.chapters.length} chapters · {unit.chapters.reduce((s, c) => s + chapterSimulationCount(c), 0)} sims
              </span>
            </div>
            <div className="cur-unit-body">
              {unit.chapters.map((chapter) => {
                const liveCount = chapter.entries.filter((e) => isLiveSimulation(e.number)).length;
                const isChapterOne = chapter.number === 1;
                return (
                  <div className="cur-chapter" key={chapter.id} id={`chapter-${chapter.number}`}>
                    <div className="cur-chapter-head">
                      <b>CH {chapter.number}</b>
                      <h3>{chapter.title}</h3>
                      <span className="cur-count">
                        {isChapterOne ? `${liveCount} live · ` : ""}
                        {chapterSimulationCount(chapter)} subtopics
                      </span>
                    </div>
                    <div className="cur-entries">
                      {chapter.entries.map((entry) => {
                        if (!entry.simulation) {
                          return (
                            <div className="cur-entry" key={entry.number} aria-level={4}>
                              <span className="cur-code">{entry.number}</span>
                              <span className="cur-title" style={{ fontWeight: 800, color: "#42586c" }}>
                                {entry.title}
                              </span>
                            </div>
                          );
                        }
                        if (isLiveSimulation(entry.number)) {
                          return (
                            <Link
                              className="cur-entry"
                              key={entry.number}
                              href={`/simulations/${entry.number}`}
                            >
                              <span className="cur-code">{entry.number}</span>
                              <span className="cur-title">{entry.title}</span>
                              <span className="cur-badge is-live">Live</span>
                              <span className="cur-go" aria-hidden="true">→</span>
                            </Link>
                          );
                        }
                        return (
                          <span className="cur-entry is-soon" key={entry.number} aria-disabled="true">
                            <span className="cur-code">{entry.number}</span>
                            <span className="cur-title">{entry.title}</span>
                            <span className="cur-badge">Coming soon</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="cur-note">
        FYNOU builds strictly one simulation per leaf subtopic from the CDC Grade 12 textbook, unit by
        unit. Want a chapter prioritised? Use the feedback link in the pilot or share which unit your class
        is studying next.
      </p>
    </main>
  );
}
