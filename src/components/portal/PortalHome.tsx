"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/components/portal/Mode";
import { PortalSearch, StatusBadge } from "@/components/portal/PortalWidgets";
import { getChapter } from "@/lib/portal";
import { readLastVisited, usePracticed, type LastVisitedSim } from "@/lib/progress";

const CH1 = getChapter("grade-12", "physics", "unit-1-mechanics", "ch-1-rotational-dynamics");
const GRADE12 = "/simulations/class/grade-12";
const GRADE11 = "/simulations/class/grade-11";
const TEACHER_HOMEWORK = "/simulations/1.7.3?mode=teacher&homework=1";
const CLASS_PROJECT = "/simulations/1.1.1?project=1";

export default function PortalHome() {
  const { mode } = useMode();
  const { ids, toggle } = usePracticed();
  const [last, setLast] = useState<LastVisitedSim | null>(null);

  useEffect(() => {
    setLast(readLastVisited());
  }, []);

  const sims = CH1?.sims ?? [];

  return (
    <main className="portal-home">
      <section className="portal-strip">
        <div className="portal-strip-text">
          <div className="eyebrow"><span /> NEB Virtual Physics Lab</div>
          <h1>Find the exact simulation for your chapter.</h1>
          <p>Curriculum-mapped experiments for Grade 12 Physics — search a code, formula, or topic. Works offline after your first visit.</p>
        </div>
        <ModeSwitch />
        <PortalSearch />
      </section>

      <section className="portal-jump" aria-label="Jump right in">
        {mode === "teacher" ? (
          <>
            <Link className="jump-card jump-primary" href={CLASS_PROJECT}>
              <span className="jump-eyebrow">Teacher · Classroom</span>
              <h2>▶ Open Classroom Presentation</h2>
              <p>Chapter 1 lesson deck — fullscreen first experiment with prev/next lesson strip.</p>
            </Link>
            <Link className="jump-card" href={TEACHER_HOMEWORK}>
              <span className="jump-eyebrow">Teacher · Homework</span>
              <h2>🔗 Build Homework Share Link</h2>
              <p>Pick a simulation, then copy a clean link with Student Mode and answers locked until attempted.</p>
            </Link>
          </>
        ) : (
          <>
            {last ? (
              <Link className="jump-card jump-primary" href={`/simulations/${last.code}`}>
                <span className="jump-eyebrow">Continue where you left off</span>
                <h2>{last.code} · {last.title}</h2>
                <p>Jump straight back into your last experiment.</p>
              </Link>
            ) : null}
            <Link className={`jump-card ${last ? "" : "jump-primary"}`} href="/simulations/1.1.1">
              <span className="jump-eyebrow">Start here · Chapter 1 complete</span>
              <h2>Rotational Dynamics · 9 live sims</h2>
              <p>Sliders, live formulas, guided questions and classroom presentation mode.</p>
            </Link>
          </>
        )}
      </section>

      <section className="portal-classes" aria-label="Choose your class">
        <h2 className="portal-section-title">Choose your class</h2>
        <div className="class-grid">
          <Link className="class-card is-active" href={GRADE12}>
            <div className="class-card-top">
              <h3>Grade 12 (+2)</h3>
              <StatusBadge status="live" />
            </div>
            <p>NEB · CDC Physics — full syllabus mapped to the 2025 textbook.</p>
            <div className="class-card-stats">
              <span><b>9 / 186</b> simulations live</span>
              <span><b>Ch. 1</b> complete · Ch. 2 building</span>
            </div>
            <span className="class-card-cta">Open Grade 12 Physics →</span>
          </Link>
          <Link className="class-card is-soon" href={GRADE11}>
            <div className="class-card-top">
              <h3>Grade 11 (+2)</h3>
              <StatusBadge status="soon" />
            </div>
            <p>NEB Grade 11 Physics — planned next after the Grade 12 portal.</p>
            <div className="class-card-stats">
              <span>Syllabus preview &amp; roadmap</span>
            </div>
            <span className="class-card-cta">See roadmap →</span>
          </Link>
        </div>
      </section>

      <section className="portal-live-now" aria-label="Live now — Unit 1 Chapter 1">
        <div className="portal-section-head">
          <h2 className="portal-section-title">Live now · Unit 1 → Chapter 1</h2>
          <Link className="text-link" href={CH1?.href ?? "/simulations/class/grade-12/physics/unit-1-mechanics/ch-1-rotational-dynamics"}>
            Chapter view <b>→</b>
          </Link>
        </div>
        <div className="live-list">
          {sims.map((sim) => (
            <div className="live-row" key={sim.code}>
              <Link href={sim.href} className="live-row-main">
                <span className="live-code">{sim.code}</span>
                <span className="live-title">{sim.title}</span>
                {sim.formula ? <span className="live-formula">{sim.formula}</span> : null}
              </Link>
              <button
                type="button"
                className={`practiced-btn${ids.includes(sim.code) ? " is-done" : ""}`}
                aria-pressed={ids.includes(sim.code)}
                title="Mark as practiced on this device"
                onClick={() => toggle(sim.code)}
              >
                {ids.includes(sim.code) ? "✓ Practiced" : "Mark practiced"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
