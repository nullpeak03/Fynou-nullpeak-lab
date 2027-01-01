import { notFound } from "next/navigation";
import Link from "next/link";
import SimulationLab from "@/components/SimulationLab";
import { CHAPTER_ONE } from "@/lib/simulations";

export function generateStaticParams() {
  return CHAPTER_ONE.map((sim) => ({ id: sim.id }));
}

export default async function SimulationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sim = CHAPTER_ONE.find((item) => item.id === id);
  if (!sim) notFound();
  return (
    <main className="lab-page">
      <nav className="lab-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulations">Rotational Dynamics</Link><span>/</span><b>{sim.id}</b>
      </nav>
      <SimulationLab key={sim.id} sim={sim} />
    </main>
  );
}
