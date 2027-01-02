import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SimCard from "@/components/SimCard";
import PracticedProgress from "@/components/PracticedProgress";
import { PortalCrumbs, StatusBadge, type Crumb } from "@/components/portal/PortalWidgets";
import {
  PORTAL_CLASSES,
  getChapter,
  getPortalClass,
  getSubject,
  getUnit,
  type PortalChapter,
  type PortalUnit,
} from "@/lib/portal";
import { CHAPTER_ONE, type Simulation } from "@/lib/simulations";

const SIM_BY_CODE = new Map<string, Simulation>(CHAPTER_ONE.map((s) => [s.id, s]));

export function generateStaticParams() {
  const params: { path: string[] }[] = [
    { path: ["grade-12"] },
    { path: ["grade-11"] },
    { path: ["grade-12", "physics"] },
  ];
  const grade12 = getPortalClass("grade-12");
  const physics = grade12?.subjects[0];
  for (const unit of physics?.units ?? []) {
    params.push({ path: ["grade-12", "physics", unit.slug] });
    for (const chapter of unit.chapters) {
      params.push({ path: ["grade-12", "physics", unit.slug, chapter.slug] });
    }
  }
  return params;
}

export const metadata: Metadata = {
  title: "Portal · FYNOU",
};

function Crumbs({ path }: { path: string[] }) {
  const items: Crumb[] = [
    { label: "FYNOU", href: "/" },
    { label: "Simulations", href: "/simulations" },
  ];
  const grade = getPortalClass(path[0]);
  const subject = getSubject(path[0], path[1] ?? "");
  const unit = getUnit(path[0], path[1] ?? "", path[2] ?? "");
  const chapter = getChapter(path[0], path[1] ?? "", path[2] ?? "", path[3] ?? "");
  if (grade) items.push({ label: grade.label, href: grade.href });
  if (subject) items.push({ label: subject.label, href: subject.href });
  if (unit) items.push({ label: `Unit ${unit.number} · ${unit.title}`, href: unit.href });
  if (chapter) items.push({ label: `Ch ${chapter.number} · ${chapter.title}`, href: chapter.href });
  return <PortalCrumbs items={items} />;
}

function ClassView({ gradeSlug }: { gradeSlug: string }) {
  const grade = getPortalClass(gradeSlug);
  if (!grade) notFound();
  if (grade.status === "soon") {
    return (
      <div className="portal-level">
        <div className="portal-placeholder">
          <StatusBadge status="soon" />
          <h1>{grade.label} Physics</h1>
          <p>{grade.blurb}</p>
          <p>
            The Grade 11 syllabus is already mapped in the curriculum tree. Explore the Grade 12 portal in the
            meantime, or view the full roadmap.
          </p>
          <div className="portal-placeholder-actions">
            <Link className="button primary" href="/simulations/class/grade-12/physics">Open Grade 12 Physics</Link>
            <Link className="button secondary" href="/curriculum">View full syllabus map</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="portal-level">
      <h1 className="portal-h1">{grade.label} · {grade.board}</h1>
      <p className="portal-sub">{grade.blurb}</p>
      <div className="subject-grid">
        {grade.subjects.map((subject) => (
          <Link key={subject.slug} className="subject-card" href={subject.href}>
            <div className="subject-card-head">
              <h2>{subject.label}</h2>
              <StatusBadge status={subject.status} />
            </div>
            <p>{subject.units.length} units · 25 chapters · 186 mapped subtopics</p>
            <span className="class-card-cta">Browse units →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SubjectView({ gradeSlug, subjectSlug }: { gradeSlug: string; subjectSlug: string }) {
  const subject = getSubject(gradeSlug, subjectSlug);
  if (!subject) notFound();
  return (
    <div className="portal-level">
      <h1 className="portal-h1">{subject.label} · NEB Grade 12</h1>
      <p className="portal-sub">Five units across the full year. Chapter 1 is live; Chapter 2 is in build.</p>
      <div className="unit-grid">
        {subject.units.map((unit: PortalUnit) => {
          const live = unit.chapters.reduce((s, c) => s + c.liveCount, 0);
          const total = unit.chapters.reduce((s, c) => s + c.simCount, 0);
          return (
            <Link key={unit.slug} className="unit-card" href={unit.href}>
              <div className="unit-card-num">{unit.number}</div>
              <div className="unit-card-body">
                <div className="unit-card-head">
                  <h2>{unit.title}</h2>
                  <StatusBadge status={unit.status} />
                </div>
                <p>{unit.chapters.length} chapters · {live}/{total} sims live</p>
              </div>
              <span className="unit-card-arrow" aria-hidden="true">→</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function UnitView({ gradeSlug, subjectSlug, unitSlug }: { gradeSlug: string; subjectSlug: string; unitSlug: string }) {
  const unit = getUnit(gradeSlug, subjectSlug, unitSlug);
  if (!unit) notFound();
  return (
    <div className="portal-level">
      <h1 className="portal-h1">Unit {unit.number} · {unit.title}</h1>
      <div className="chapter-grid">
        {unit.chapters.map((chapter: PortalChapter) => (
          <Link key={chapter.slug} className="chapter-card" href={chapter.href}>
            <div className="chapter-card-top">
              <span className="chapter-code">Chapter {chapter.number}</span>
              <StatusBadge status={chapter.status} />
            </div>
            <h2>{chapter.title}</h2>
            <p>
              {chapter.status === "live"
                ? `${chapter.liveCount}/${chapter.simCount} simulations live`
                : `${chapter.simCount} subtopics mapped · ${chapter.status === "building" ? "in development" : "planned"}`}
            </p>
            <span className="class-card-cta">{chapter.status === "live" ? "Open chapter →" : "Preview topics →"}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ChapterView({
  gradeSlug, subjectSlug, unitSlug, chapterSlug,
}: { gradeSlug: string; subjectSlug: string; unitSlug: string; chapterSlug: string }) {
  const chapter = getChapter(gradeSlug, subjectSlug, unitSlug, chapterSlug);
  if (!chapter) notFound();
  return (
    <div className="portal-level">
      <div className="chapter-hero">
        <div>
          <span className="chapter-code">Chapter {chapter.number}</span>
          <h1 className="portal-h1">{chapter.title}</h1>
          {chapter.status === "live" ? <PracticedProgress codes={chapter.sims.map((s) => s.code)} /> : null}
        </div>
        <StatusBadge status={chapter.status} />
      </div>

      {chapter.status !== "live" ? (
        <div className="portal-note">
          This chapter is <strong>{chapter.status === "building" ? "in development" : "planned"}</strong>. Its NEB
          subtopics are mapped below so you can see exactly what is coming. Chapter 1 · Rotational Dynamics is live now.
        </div>
      ) : null}

      <div className="topic-blocks">
        {chapter.topics.map((topic) => (
          <section className="topic-block" key={topic.code}>
            <h2 className="topic-head">
              <span className="topic-code">{topic.code}</span>
              {topic.title}
            </h2>
            <div className="topic-sim-grid">
              {topic.sims.map((sim, i) => {
                const typed = SIM_BY_CODE.get(sim.code);
                if (sim.status === "live" && typed) {
                  return (
                    <div className="chapter-sim-cell" key={sim.code}>
                      <SimCard sim={typed} index={i} />
                      {sim.cdcPages ? <span className="chapter-sim-ref">CDC textbook {sim.cdcPages}</span> : null}
                    </div>
                  );
                }
                return (
                  <div className="locked-sim" key={sim.code} aria-disabled="true">
                    <div className="locked-sim-top">
                      <span className="locked-code">{sim.code}</span>
                      <StatusBadge status="planned" />
                    </div>
                    <b>{sim.title}</b>
                    {sim.formula ? <span className="locked-formula">{sim.formula}</span> : null}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default async function PortalRoutePage({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  return (
    <main className="inner-page portal-route">
      <Crumbs path={path} />
      {path.length === 1 ? <ClassView gradeSlug={path[0]} /> : null}
      {path.length === 2 ? <SubjectView gradeSlug={path[0]} subjectSlug={path[1]} /> : null}
      {path.length === 3 ? <UnitView gradeSlug={path[0]} subjectSlug={path[1]} unitSlug={path[2]} /> : null}
      {path.length === 4 ? (
        <ChapterView
          gradeSlug={path[0]}
          subjectSlug={path[1]}
          unitSlug={path[2]}
          chapterSlug={path[3]}
        />
      ) : null}
      {path.length > 4 ? notFound() : null}
    </main>
  );
}
