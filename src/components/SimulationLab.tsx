"use client";

import { useEffect, useMemo, useState } from "react";
import type { Simulation } from "@/lib/simulations";

type Values = Record<string, number>;

const defaults: Record<string, Values> = {
  kinematics: { radius: 0.5, omega: 4 },
  energy: { inertia: 1.69, omega: 5 },
  gyration: { mass: 3, inertia: 1.69 },
  rod: { mass: 3, length: 1.3, axis: 0 },
  torque: { torque: 11.76, inertia: 0.96, radius: 1.2 },
  power: { torque: 1272.72, angle: 360, time: 1 },
  momentum: { inertia: 3, omega: 4 },
  "torque-change": { inertia: 3, initial: 4, final: 8, time: 2 },
  conservation: { omega: 4, distance: 0.7, mass: 2 },
};

function Slider({ label, value, unit, min, max, step, onChange }: { label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <label className="control-row">
      <span className="control-label"><b>{label}</b><output>{value.toFixed(step < 0.1 ? 3 : step < 1 ? 2 : 1)} {unit}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function Stage({ sim, values, running }: { sim: Simulation; values: Values; running: boolean }) {
  const phase = running ? (Date.now() / 1200) % (Math.PI * 2) : 0;
  const cx = 250;
  const cy = 220;

  if (sim.type === "conservation") {
    const distance = values.distance / 0.7;
    const inertia = 1.2 + 2 * values.mass * values.distance * values.distance;
    const referenceI = 1.2 + 2 * values.mass * 0.49;
    const omega = referenceI * values.omega / inertia;
    const arm = 38 + distance * 85;
    return (
      <svg className="lab-stage" viewBox="0 0 500 440" role="img" aria-label="Rotating skater with adjustable weights">
        <defs><radialGradient id="floor"><stop offset="0" stopColor="#18395d" /><stop offset="1" stopColor="#0b1728" /></radialGradient></defs>
        <rect width="500" height="440" fill="url(#floor)" /><ellipse cx="250" cy="360" rx="170" ry="24" fill="#06101e" opacity=".7" />
        <g transform={`translate(${cx} ${cy}) rotate(${running ? omega * 18 : 12})`}>
          <ellipse cx="0" cy="138" rx="62" ry="12" fill="#38bdf8" opacity=".28" /><circle r="126" fill="none" stroke="#24516f" strokeWidth="2" strokeDasharray="7 9" />
          <circle cy="-8" r="44" fill="#15516d" stroke="#67e8f9" strokeWidth="3" /><circle cy="-84" r="30" fill="#d6a47a" stroke="#8c5d43" strokeWidth="3" />
          <path d="M-24 -24 C-36 35 -24 72 0 86 C24 72 36 35 24 -24Z" fill="#206587" stroke="#67e8f9" strokeWidth="3" />
          <path d={`M-24 -8 L-${arm} -52`} stroke="#d6a47a" strokeWidth="18" strokeLinecap="round" /><path d={`M24 -8 L${arm} -52`} stroke="#d6a47a" strokeWidth="18" strokeLinecap="round" />
          <circle cx="-arm" cy="-52" r="24" fill="#f59e0b" stroke="#ffe3a3" strokeWidth="3" /><circle cx={arm} cy="-52" r="24" fill="#f59e0b" stroke="#ffe3a3" strokeWidth="3" />
          <path d="M-20 78 L-55 148 M20 78 L55 148" stroke="#182f49" strokeWidth="19" strokeLinecap="round" />
        </g>
        <text x="250" y="36" textAnchor="middle" fill="#dcecff" fontSize="17">Angular momentum L = {(referenceI * values.omega).toFixed(2)} kg·m²/s</text>
        <text x="250" y="414" textAnchor="middle" fill="#67e8f9" fontSize="16">ω = {omega.toFixed(2)} rad/s · I = {inertia.toFixed(2)} kg·m²</text>
      </svg>
    );
  }

  if (sim.type === "rod") {
    const end = values.axis > 0.5;
    const pivot = end ? 105 : cx;
    const length = 330;
    return (
      <svg className="lab-stage" viewBox="0 0 500 440" role="img" aria-label="Uniform rod moment of inertia experiment">
        <rect width="500" height="440" fill="#0b1728" /><ellipse cx="250" cy="350" rx="180" ry="24" fill="#06101e" />
        <g transform={`rotate(${running ? Math.sin(phase) * 18 : 12} ${pivot} 220)`}>
          <rect x={pivot - (end ? 0 : length / 2)} y="208" width={end ? length : length} height="24" rx="12" fill="#b78355" stroke="#e9bf92" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((n) => <line key={n} x1={pivot - (end ? 0 : length / 2) + n * (length / 5)} y1="208" x2={pivot - (end ? 0 : length / 2) + n * (length / 5)} y2="232" stroke="#71472d" />)}
        </g>
        <circle cx={pivot} cy="220" r="15" fill="#67e8f9" stroke="#dffaff" strokeWidth="3" />
        <path d={`M${pivot} 220 L${pivot} 150`} stroke="#34d399" strokeWidth="3" markerEnd="url(#arrow)" />
        <text x="250" y="70" textAnchor="middle" fill="#dcecff" fontSize="18">{end ? `I = ML²/3 = ${(values.mass * values.length * values.length / 3).toFixed(2)} kg·m²` : `I = ML²/12 = ${(values.mass * values.length * values.length / 12).toFixed(2)} kg·m²`}</text>
      </svg>
    );
  }

  if (sim.type === "gyration") {
    const k = Math.sqrt(values.inertia / values.mass);
    const radius = 60 + k * 55;
    return (
      <svg className="lab-stage" viewBox="0 0 500 440" role="img" aria-label="Radius of gyration experiment">
        <rect width="500" height="440" fill="#0b1728" /><circle cx="250" cy="220" r={radius} fill="none" stroke="#24516f" strokeWidth="3" strokeDasharray="8 8" />
        <g transform={`rotate(${running ? phase * 20 : 0} 250 220)`}><circle cx="250" cy="220" r="10" fill="#67e8f9" /><circle cx={250 + radius} cy="220" r="28" fill="#f59e0b" stroke="#ffe3a3" strokeWidth="3" /><line x1="250" y1="220" x2={250 + radius} y2="220" stroke="#67e8f9" strokeWidth="4" /></g>
        <text x="250" y="390" textAnchor="middle" fill="#dcecff" fontSize="18">K = {k.toFixed(3)} m</text>
      </svg>
    );
  }

  const angle = running ? phase : 0;
  const omega = sim.type === "kinematics" ? values.omega : sim.type === "momentum" ? values.omega : 3;
  const radius = sim.type === "kinematics" ? 90 + values.radius * 70 : 150;
  const pointX = cx + radius * Math.cos(angle);
  const pointY = cy + radius * Math.sin(angle);
  return (
    <svg className="lab-stage" viewBox="0 0 500 440" role="img" aria-label={`${sim.title} experiment`}>
      <defs><radialGradient id="space"><stop offset="0" stopColor="#173657" /><stop offset="1" stopColor="#091525" /></radialGradient><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#34d399" /></marker></defs>
      <rect width="500" height="440" fill="url(#space)" /><circle cx={cx} cy={cy} r={radius} fill="none" stroke="#29465f" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="18" fill="#67e8f9" /><line x1={cx} y1={cy} x2={pointX} y2={pointY} stroke="#67e8f9" strokeWidth="6" strokeLinecap="round" />
      <circle cx={pointX} cy={pointY} r="20" fill="#38bdf8" stroke="#bff3ff" strokeWidth="3" />
      {sim.type === "kinematics" && <><path d={`M${pointX} ${pointY} L${pointX + (-Math.sin(angle))*70} ${pointY + Math.cos(angle)*70}`} stroke="#34d399" strokeWidth="5" markerEnd="url(#arrow)" /><text x={pointX + 10} y={pointY - 25} fill="#34d399" fontSize="15">v = {(values.radius * omega).toFixed(2)} m/s</text></>}
      {sim.type === "energy" && <circle cx={cx} cy={cy} r="126" fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray={`${values.omega * 8} 20`} />}
      {sim.type === "momentum" && <path d="M250 80 C340 80 380 130 380 220" fill="none" stroke="#34d399" strokeWidth="5" markerEnd="url(#arrow)" />}
      {sim.type === "torque" && <><path d="M250 220 L390 220" stroke="#ef767a" strokeWidth="6" markerEnd="url(#arrow)" /><text x="360" y="205" fill="#ef767a" fontSize="15">τ</text></>}
      {sim.type === "power" && <><path d="M250 220 L390 220" stroke="#ef767a" strokeWidth="6" markerEnd="url(#arrow)" /><text x="360" y="205" fill="#ef767a" fontSize="15">τθ</text></>}
      {sim.type === "torque-change" && <><path d="M250 80 C340 80 380 130 380 220" fill="none" stroke="#34d399" strokeWidth="5" markerEnd="url(#arrow)" /><text x="250" y="390" textAnchor="middle" fill="#dcecff" fontSize="16">ΔL / Δt = τ</text></>}
      <text x="250" y="395" textAnchor="middle" fill="#dcecff" fontSize="17">{sim.formula}</text>
    </svg>
  );
}

export default function SimulationLab({ sim }: { sim: Simulation }) {
  const [values, setValues] = useState<Values>(defaults[sim.type]);
  const [running, setRunning] = useState(true);
  const [guidance, setGuidance] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);

  useEffect(() => {
    const next = { ...defaults[sim.type] };
    const qs = new URLSearchParams(window.location.search);
    Object.keys(next).forEach((key) => {
      const raw = qs.get(key);
      if (raw !== null && Number.isFinite(Number(raw))) next[key] = Number(raw);
    });
    setValues(next);
  }, [sim.type]);

  useEffect(() => {
    const qs = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== defaults[sim.type][key]) qs.set(key, String(value));
    });
    const query = qs.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [values, sim.type]);

  const set = (key: string, value: number) => setValues((current) => ({ ...current, [key]: value }));
  const readouts = useMemo(() => {
    if (sim.type === "kinematics") return [{ label: "Linear velocity", value: `${(values.radius * values.omega).toFixed(2)} m/s` }, { label: "Centripetal acceleration", value: `${(values.radius * values.omega ** 2).toFixed(2)} m/s²` }];
    if (sim.type === "energy") return [{ label: "Rotational energy", value: `${(0.5 * values.inertia * values.omega ** 2).toFixed(2)} J` }, { label: "Angular momentum", value: `${(values.inertia * values.omega).toFixed(2)} kg·m²/s` }];
    if (sim.type === "gyration") return [{ label: "Radius of gyration", value: `${Math.sqrt(values.inertia / values.mass).toFixed(3)} m` }];
    if (sim.type === "rod") { const i = values.mass * values.length ** 2 * (values.axis > 0.5 ? 1 / 3 : 1 / 12); return [{ label: "Moment of inertia", value: `${i.toFixed(3)} kg·m²` }]; }
    if (sim.type === "torque") { const alpha = values.torque / values.inertia; return [{ label: "Angular acceleration", value: `${alpha.toFixed(2)} rad/s²` }, { label: "Tangential acceleration", value: `${(alpha * values.radius).toFixed(2)} m/s²` }]; }
    if (sim.type === "power") { const work = values.torque * values.angle * Math.PI / 180; return [{ label: "Work", value: `${work.toFixed(2)} J` }, { label: "Average power", value: `${(work / values.time).toFixed(2)} W` }]; }
    if (sim.type === "momentum") return [{ label: "Angular momentum", value: `${(values.inertia * values.omega).toFixed(2)} kg·m²/s` }];
    if (sim.type === "torque-change") { const delta = values.inertia * (values.final - values.initial); return [{ label: "Angular momentum change", value: `${delta.toFixed(2)} kg·m²/s` }, { label: "Average torque", value: `${(delta / values.time).toFixed(2)} N·m` }]; }
    const i = 1.2 + 2 * values.mass * values.distance ** 2;
    const reference = 1.2 + 2 * values.mass * 0.49;
    return [{ label: "Moment of inertia", value: `${i.toFixed(2)} kg·m²` }, { label: "Angular velocity", value: `${(reference * values.omega / i).toFixed(2)} rad/s` }, { label: "Angular momentum", value: `${(reference * values.omega).toFixed(2)} kg·m²/s` }];
  }, [sim.type, values]);

  const steps = [
    "Change one variable and observe the stage.",
    "Make a prediction before moving the second variable.",
    "Use the readouts to explain what stayed constant.",
  ];

  return (
    <section className="lab-shell">
      <header className="lab-title"><div><span className="simulation-id">{sim.id}</span><h1>{sim.title}</h1></div><div className="lab-actions"><button onClick={() => setRunning((value) => !value)}>{running ? "Pause" : "Play"}</button><button onClick={() => setValues(defaults[sim.type])}>Reset</button></div></header>
      <div className="lab-layout">
        <div className="experiment-column">
          <div className="stage-card"><Stage sim={sim} values={values} running={running} /></div>
          <div className="readout-strip">{readouts.map((readout) => <div key={readout.label}><span>{readout.label}</span><strong>{readout.value}</strong></div>)}</div>
          <div className="guided-card"><div className="guided-head"><span>Guided exploration</span><b>{guidance + 1} / {steps.length}</b></div><p>{steps[guidance]}</p><div className="guided-actions"><button disabled={guidance === 0} onClick={() => setGuidance((value) => value - 1)}>Back</button><button onClick={() => setGuidance((value) => Math.min(steps.length - 1, value + 1))}>Next</button></div></div>
        </div>
        <aside className="control-panel">
          <div className="panel-head"><h2>Variables</h2><button onClick={() => setAnswer(null)} title="Clear check">Clear</button></div>
          {sim.type === "kinematics" && <><Slider label="Radius" value={values.radius} unit="m" min={0.1} max={2} step={0.05} onChange={(value) => set("radius", value)} /><Slider label="Angular velocity" value={values.omega} unit="rad/s" min={1} max={20} step={0.1} onChange={(value) => set("omega", value)} /></>}
          {sim.type === "energy" && <><Slider label="Moment of inertia" value={values.inertia} unit="kg·m²" min={0.1} max={5} step={0.1} onChange={(value) => set("inertia", value)} /><Slider label="Angular velocity" value={values.omega} unit="rad/s" min={0} max={20} step={0.25} onChange={(value) => set("omega", value)} /></>}
          {sim.type === "gyration" && <><Slider label="Mass" value={values.mass} unit="kg" min={0.5} max={20} step={0.5} onChange={(value) => set("mass", value)} /><Slider label="Moment of inertia" value={values.inertia} unit="kg·m²" min={0.01} max={10} step={0.01} onChange={(value) => set("inertia", value)} /></>}
          {sim.type === "rod" && <><Slider label="Mass" value={values.mass} unit="kg" min={0.1} max={10} step={0.1} onChange={(value) => set("mass", value)} /><Slider label="Length" value={values.length} unit="m" min={0.2} max={5} step={0.1} onChange={(value) => set("length", value)} /><Slider label="Axis position" value={values.axis} unit="0 centre / 1 end" min={0} max={1} step={1} onChange={(value) => set("axis", value)} /></>}
          {sim.type === "torque" && <><Slider label="Torque" value={values.torque} unit="N·m" min={0} max={50} step={0.5} onChange={(value) => set("torque", value)} /><Slider label="Moment of inertia" value={values.inertia} unit="kg·m²" min={0.1} max={10} step={0.1} onChange={(value) => set("inertia", value)} /><Slider label="Radius" value={values.radius} unit="m" min={0.1} max={3} step={0.1} onChange={(value) => set("radius", value)} /></>}
          {sim.type === "power" && <><Slider label="Torque" value={values.torque} unit="N·m" min={0} max={5000} step={10} onChange={(value) => set("torque", value)} /><Slider label="Angular displacement" value={values.angle} unit="deg" min={0} max={720} step={10} onChange={(value) => set("angle", value)} /><Slider label="Time" value={values.time} unit="s" min={0.1} max={20} step={0.1} onChange={(value) => set("time", value)} /></>}
          {(sim.type === "momentum" || sim.type === "torque-change") && <>{sim.type === "torque-change" ? <><Slider label="Moment of inertia" value={values.inertia} unit="kg·m²" min={0.1} max={10} step={0.1} onChange={(value) => set("inertia", value)} /><Slider label="Initial velocity" value={values.initial} unit="rad/s" min={-20} max={20} step={0.25} onChange={(value) => set("initial", value)} /><Slider label="Final velocity" value={values.final} unit="rad/s" min={-20} max={20} step={0.25} onChange={(value) => set("final", value)} /><Slider label="Time" value={values.time} unit="s" min={0.1} max={20} step={0.1} onChange={(value) => set("time", value)} /></> : <><Slider label="Moment of inertia" value={values.inertia} unit="kg·m²" min={0.1} max={10} step={0.1} onChange={(value) => set("inertia", value)} /><Slider label="Angular velocity" value={values.omega} unit="rad/s" min={-20} max={20} step={0.25} onChange={(value) => set("omega", value)} /></>}</>}
          {sim.type === "conservation" && <><Slider label="Initial angular velocity" value={values.omega} unit="rad/s" min={1} max={8} step={0.25} onChange={(value) => set("omega", value)} /><Slider label="Weight distance" value={values.distance} unit="m" min={0.2} max={0.7} step={0.05} onChange={(value) => set("distance", value)} /><Slider label="Each weight" value={values.mass} unit="kg" min={0} max={5} step={0.25} onChange={(value) => set("mass", value)} /></>}
          <div className="formula-panel"><span>Formula</span><strong>{sim.formula}</strong></div>
        </aside>
      </div>
    </section>
  );
}
