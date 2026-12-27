import { notFound } from "next/navigation";
import Link from "next/link";
import SimulationShell from "@/components/SimulationShell";
import { CURRICULUM, findSimulation, slugify } from "@/lib/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  const params: { class: string; subject: string; unit: string; chapter: string; subtopic: string }[] = [];
  for (const unit of CURRICULUM.units) {
    for (const chapter of unit.chapters) {
      for (const entry of chapter.entries) {
        if (!entry.simulation) continue;
        params.push({
          class: slugify(CURRICULUM.class),
          subject: slugify(CURRICULUM.subject),
          unit: slugify(unit.title),
          chapter: slugify(chapter.title),
          subtopic: entry.slug,
        });
      }
    }
  }
  return params;
}

export default async function SimulationPage({
  params,
}: {
  params: Promise<{ class: string; subject: string; unit: string; chapter: string; subtopic: string }>;
}) {
  const { unit, chapter, subtopic } = await params;
  const found = findSimulation(unit, chapter, subtopic);
  if (!found) notFound();

  return (
    <main>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">FYNOU</Link>
        {found.trail.map((crumb, i) => (
          <span key={crumb}>
            {i > 0 ? "› " : ""}
            {i === found.trail.length - 1 ? <b>{crumb}</b> : crumb}
          </span>
        ))}
      </nav>
      <h1 style={{ fontSize: "1.35rem", marginTop: 0 }}>
        <span className="entry-num">{found.entry.number}</span>
        {found.entry.title}
      </h1>
      <SimulationShell number={found.entry.number} title={found.entry.title} />
    </main>
  );
}
