import Link from "next/link";
import { CHAPTER_ONE } from "@/lib/simulations";

export default function CurriculumPage() {
  return (
    <main className="content-page">
      <div className="eyebrow"><span /> NEB Grade 12 Physics</div>
      <h1>Curriculum</h1>
      <p style={{ color: "#68798d", maxWidth: 620, lineHeight: 1.7 }}>Chapter 1 is complete and validated first. The remaining chapters will be added only after the chapter’s interaction model, accessibility, formulas, and guided checks pass review.</p>
      <div className="curriculum-list" style={{ marginTop: 32 }}>
        {CHAPTER_ONE.map((sim) => (
          <Link className="curriculum-row" href={`/simulations/${sim.id}`} key={sim.id}>
            <b>{sim.id}</b><span>{sim.title}</span><small>{sim.formula}</small>
          </Link>
        ))}
      </div>
    </main>
  );
}
