import Link from "next/link";
import type { Simulation } from "@/lib/simulations";

/** Curriculum simulation card with a lightweight CSS apparatus preview. */
export default function SimCard({ sim, index }: { sim: Simulation; index: number }) {
  return (
    <Link className="simulation-card" href={`/simulations/${sim.id}`}>
      <div className={`card-preview preview-${sim.type}`}>
        <div className="preview-grid" />
        {sim.type === "conservation" ? (
          <>
            <div className="mini-chair" /><div className="mini-arm left" /><div className="mini-arm right" />
            <i className="mini-weight wa" /><i className="mini-weight wb" />
          </>
        ) : sim.type === "rod" ? (
          <><div className="mini-rod" /><div className="mini-pivot" /></>
        ) : sim.type === "gyration" ? (
          <><div className="mini-circle" /><div className="mini-radius" /><i className="mini-mass" /></>
        ) : sim.type === "momentum" ? (
          <><div className="mini-wheel" /><i className="mini-arrow" /></>
        ) : sim.type === "torque-change" ? (
          <><div className="mini-wheel" /><i className="mini-arrow coral" /></>
        ) : sim.type === "power" ? (
          <><div className="mini-wheel" /><i className="mini-force" /></>
        ) : sim.type === "torque" ? (
          <><div className="mini-disc" /><i className="mini-point" /><i className="mini-force" /></>
        ) : sim.type === "energy" ? (
          <><div className="mini-wheel" /><div className="energy-bars"><i /><i /><i /></div></>
        ) : (
          <><div className="mini-disc" /><i className="mini-point" /><i className="mini-vector" /></>
        )}
        <span className="preview-index">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="card-body">
        <span className="simulation-id">{sim.id}</span>
        <h3>{sim.title}</h3>
        <p>{sim.summary}</p>
        <div className="formula">{sim.formula}</div>
      </div>
    </Link>
  );
}
