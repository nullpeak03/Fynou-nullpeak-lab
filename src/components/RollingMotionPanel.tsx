"use client";

/**
 * P2 exam enrichment (review 2027-01-01): rolling motion down an incline,
 * combining translational + rotational KE — a frequent NEB/IOE question.
 * Self-contained calculator with an SVG incline; not one of the 186 leaf sims.
 */
import { useState } from "react";
import { fmt } from "@/lib/format";

type Shape = { id: string; label: string; c: number };

const SHAPES: Shape[] = [
  { id: "sphere", label: "Solid sphere (c = 2/5)", c: 2 / 5 },
  { id: "disc", label: "Solid disc / cylinder (c = 1/2)", c: 1 / 2 },
  { id: "ring", label: "Thin ring (c = 1)", c: 1 },
];

const G = 9.8;

export default function RollingMotionPanel() {
  const [shapeId, setShapeId] = useState("disc");
  const [height, setHeight] = useState(2);
  const [angleDeg, setAngleDeg] = useState(30);

  const shape = SHAPES.find((s) => s.id === shapeId) ?? SHAPES[1];
  const sin = Math.sin((angleDeg * Math.PI) / 180);
  const vBottom = Math.sqrt((2 * G * height) / (1 + shape.c));
  const acceleration = (G * sin) / (1 + shape.c);
  const inclineLength = height / Math.max(sin, 0.01);

  return (
    <section className="enrich-panel" aria-labelledby="rolling-title">
      <h2 id="rolling-title">Enrichment · Rolling motion down an incline</h2>
      <p className="enrich-sub">
        Combines translational <b>½mv²</b> and rotational <b>½Iω²</b> energy (NEB board / IOE pattern).
        For a body with <b>I = c mR²</b> rolling without slipping (<b>ω = v/R</b>):
      </p>
      <div className="enrich-grid">
        <div className="enrich-stage">
          <svg viewBox="0 0 520 300" role="img" aria-label="Body rolling down an inclined plane">
            <line x1="60" y1="250" x2="470" y2="250" stroke="#33506b" strokeWidth="3" />
            <line
              x1="120" y1="250"
              x2={120 + Math.cos((angleDeg * Math.PI) / 180) * 330}
              y2={250 - Math.sin((angleDeg * Math.PI) / 180) * 330}
              stroke="#67e8f9" strokeWidth="6" strokeLinecap="round"
            />
            {/* height marker */}
            <line x1="430" y1="250" x2="430" y2={250 - height * 60} stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 5" />
            <text x="440" y={250 - height * 30} fill="#fbbf24" fontSize="14" fontWeight="700">h = {fmt(height, 1)} m</text>
            {/* rolling body near the bottom */}
            <circle cx={150 + Math.cos((angleDeg * Math.PI) / 180) * 250} cy={238 - Math.sin((angleDeg * Math.PI) / 180) * 250} r="22" fill="#f5a94c" stroke="#ffe3a3" strokeWidth="3" />
            <circle cx={150 + Math.cos((angleDeg * Math.PI) / 180) * 250} cy={238 - Math.sin((angleDeg * Math.PI) / 180) * 250} r="5" fill="#0b1f30" />
            <text x="70" y="285" fill="#9fb3c8" fontSize="13">θ = {angleDeg}° · s ≈ {fmt(inclineLength, 1)} m</text>
          </svg>
        </div>
        <div className="enrich-controls">
          <div className="control-row">
            <label className="control-label" htmlFor="rolling-shape">
              <span><b>Body shape</b></span>
            </label>
            <select
              id="rolling-shape"
              value={shapeId}
              onChange={(e) => setShapeId(e.target.value)}
              style={{ width: "100%", marginTop: 8, padding: "9px 10px", borderRadius: 8, border: "1px solid #d4e0e9", font: "inherit" }}
            >
              {SHAPES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div className="control-row">
            <label className="control-label" htmlFor="rolling-h">
              <span><b>Height h</b></span>
              <output>{fmt(height, 1)} m</output>
            </label>
            <input id="rolling-h" aria-label="Incline height in metres" type="range" min={0.5} max={8} step={0.1} value={height} onChange={(e) => setHeight(Number(e.target.value))} />
          </div>
          <div className="control-row">
            <label className="control-label" htmlFor="rolling-angle">
              <span><b>Incline angle θ</b></span>
              <output>{angleDeg}°</output>
            </label>
            <input id="rolling-angle" aria-label="Incline angle in degrees" type="range" min={10} max={60} step={1} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} />
          </div>
          <div className="enrich-result">
            <div className="readout-card">
              <span>Speed at bottom v = √(2gh/(1+c))</span>
              <strong>{fmt(vBottom, 2)} m/s</strong>
            </div>
            <div className="readout-card">
              <span>Acceleration a = g sinθ/(1+c)</span>
              <strong>{fmt(acceleration, 2)} m/s²</strong>
            </div>
          </div>
          <p className="source-note" style={{ marginTop: 12 }}>
            Friction is assumed sufficient for pure rolling without slipping; mass and radius cancel from the result.
          </p>
        </div>
      </div>
    </section>
  );
}
