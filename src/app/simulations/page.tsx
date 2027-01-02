import type { Metadata } from "next";
import { CHAPTER_ONE } from "@/lib/simulations";
import SimCard from "@/components/SimCard";

export const metadata: Metadata = {
  title: "Chapter 1 Simulations · Rotational Dynamics",
  description:
    "Nine interactive NEB Grade 12 Physics simulations for Rotational Dynamics: kinematics, energy, inertia, torque, work, angular momentum and conservation.",
};

export default function SimulationsPage() {
  return (
    <main className="inner-page">
      <header className="page-header">
        <div className="eyebrow"><span /> Grade 12 · Mechanics · Unit 1</div>
        <h1>Rotational Dynamics</h1>
        <p>Chapter 1 · 9 interactive experiments, mapped one-to-one to CDC textbook subtopics.</p>
      </header>
      <div className="simulation-grid">
        {CHAPTER_ONE.map((sim, index) => <SimCard key={sim.id} sim={sim} index={index} />)}
      </div>
    </main>
  );
}
