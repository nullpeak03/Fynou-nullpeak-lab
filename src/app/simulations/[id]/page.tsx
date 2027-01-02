import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SimulationLab from "@/components/SimulationLab";
import RollingMotionPanel from "@/components/RollingMotionPanel";
import { CHAPTER_ONE } from "@/lib/simulations";
import { findByNumber } from "@/lib/curriculum";
import { slugify } from "@/lib/portal";

export function generateStaticParams() {
  return CHAPTER_ONE.map((sim) => ({ id: sim.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const sim = CHAPTER_ONE.find((item) => item.id === id);
  if (!sim) return { title: "Simulation not found" };
  const title = `${sim.id} ${sim.title}`;
  return {
    title,
    description: sim.summary,
    alternates: { canonical: `/simulations/${sim.id}` },
    openGraph: {
      title: `${title} · FYNOU`,
      description: sim.summary,
      url: `/simulations/${sim.id}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "FYNOU physics simulation" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · FYNOU`,
      description: sim.summary,
      images: ["/og.png"],
    },
  };
}

export default async function SimulationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sim = CHAPTER_ONE.find((item) => item.id === id);
  if (!sim) notFound();

  const location = findByNumber(id);
  // Spec 07 Topic level: x.y parent group for x.y.z simulations. Section-level
  // leaf sims (1.2, 1.5, 1.6) collapse the duplicate topic==code crumb.
  const topicCode = id.split(".").length === 3 ? id.split(".").slice(0, 2).join(".") : null;
  const topicTitle = topicCode
    ? location?.chapter.entries.find((e) => e.number === topicCode)?.title ?? topicCode
    : null;

  return (
    <main className="lab-page">
      <nav className="lab-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">FYNOU</Link>
        <span>/</span>
        <Link href="/simulations/class/grade-12">Grade 12</Link>
        <span>/</span>
        <Link href="/simulations/class/grade-12/physics">Physics</Link>
        {location ? (
          <>
            <span>/</span>
            <Link href={`/simulations/class/grade-12/physics/unit-${location.unit.number}-${slugify(location.unit.title)}`}>
              Unit {location.unit.number} · {location.unit.title}
            </Link>
            <span>/</span>
            <Link href={`/simulations/class/grade-12/physics/unit-${location.unit.number}-${slugify(location.unit.title)}/ch-${location.chapter.number}-${slugify(location.chapter.title)}`}>
              Ch {location.chapter.number} · {location.chapter.title}
            </Link>
            {topicCode ? (
              <>
                <span>/</span>
                <span className="bc-topic">{topicCode} · {topicTitle}</span>
              </>
            ) : null}
            <span>/</span>
            <b>{sim.id}</b>
          </>
        ) : (
          <>
            <span>/</span>
            <Link href="/simulations">Rotational Dynamics</Link>
            <span>/</span>
            <b>{sim.id}</b>
          </>
        )}
      </nav>
      <SimulationLab key={sim.id} sim={sim} teacherTip={location?.entry.teacher_tip} />
      {sim.id === "1.2" ? <RollingMotionPanel /> : null}
    </main>
  );
}
