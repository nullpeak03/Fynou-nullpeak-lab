"use client";

import Link from "next/link";
import { CHAPTER_ONE } from "@/lib/simulations";

function indexOf(code: string): number {
  return CHAPTER_ONE.findIndex((s) => s.id === code);
}

/** Compact numbered strip for Teacher Mode smartboard lessons. */
export function LessonStrip({ simId }: { simId: string }) {
  const current = indexOf(simId);
  return (
    <nav className="lesson-strip" aria-label="Chapter 1 lesson order">
      <span className="lesson-strip-label">Ch. 1 lesson</span>
      <div className="lesson-strip-chips">
        {CHAPTER_ONE.map((s, i) => (
          <Link
            key={s.id}
            href={`/simulations/${s.id}`}
            className={`lesson-chip${i === current ? " is-current" : ""}`}
            aria-current={i === current ? "page" : undefined}
            title={s.title}
          >
            {s.id}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Previous / next simulation pager shown to every learner. */
export function LessonPager({ simId }: { simId: string }) {
  const current = indexOf(simId);
  const prev = current > 0 ? CHAPTER_ONE[current - 1] : null;
  const next = current >= 0 && current < CHAPTER_ONE.length - 1 ? CHAPTER_ONE[current + 1] : null;
  return (
    <nav className="lesson-pager" aria-label="Previous and next simulation">
      {prev ? (
        <Link className="lesson-pager-link" href={`/simulations/${prev.id}`}>
          <span>← Previous</span>
          <b>{prev.id} · {prev.title}</b>
        </Link>
      ) : <span />}
      {next ? (
        <Link className="lesson-pager-link is-next" href={`/simulations/${next.id}`}>
          <span>Next →</span>
          <b>{next.id} · {next.title}</b>
        </Link>
      ) : null}
    </nav>
  );
}
