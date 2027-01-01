import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SimulationLab from "@/components/SimulationLab";
import { CHAPTER_ONE } from "@/lib/simulations";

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

  return (
    <main className="lab-page">
      <nav className="lab-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulations">Rotational Dynamics</Link>
        <span>/</span>
        <b>{sim.id}</b>
      </nav>
      <SimulationLab key={sim.id} sim={sim} />
    </main>
  );
}
