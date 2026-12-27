"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Simulation } from "@/lib/simulations";

type Values = Record<string, number>;

const defaults: Record<string, Values> = {
  kinematics: { radius: 0.5, omega: 4 },
  energy: { inertia: 1.7, omega: 5 },
  gyration: { mass: 3, inertia: 1.69 },
  rod: { mass: 3, length: 1.3, axis: 0 },
  torque: { torque: 12, inertia: 1, radius: 1.2 },
  power: { torque: 1270, angle: 360, time: 1 },
  momentum: { inertia: 3, omega: 4 },
  "torque-change": { inertia: 3, initial: 4, final: 8, time: 2 },
  conservation: { omega: 4, distance: 0.7, mass: 2 },
};

const ranges: Record<string, [number, number, number]> = {
  radius: [0.1, 2, 0.05], omega: [-20, 20, 0.25], inertia: [0.1, 10, 0.1],
  mass: [0, 20, 0.25], length: [0.2, 5, 0.1], axis: [0, 1, 1],
  torque: [0, 5000, 10], angle: [0, 720, 10], time: [0.1, 20, 0.1],
  initial: [-20, 20, 0.25], final: [-20, 20, 0.25], distance: [0.2, 0.7, 0.05],
};

function getRange(type: Simulation["type"], key: string) {
  const overrides: Record<string, Partial<Record<string, [number, number, number]>>> = {
    kinematics: { omega: [1, 20, 0.1] },
    energy: { inertia: [0.1, 5, 0.1], omega: [0, 20, 0.25] },
    gyration: { mass: [0.5, 20, 0.5], inertia: [0.01, 10, 0.01] },
    rod: { mass: [0.1, 10, 0.1] },
    torque: { torque: [0, 50, 0.5], inertia: [0.1, 10, 0.1], radius: [0.1, 3, 0.1] },
    power: { torque: [0, 5000, 10], angle: [0, 720, 10], time: [0.1, 20, 0.1] },
    momentum: { inertia: [0.1, 10, 0.1], omega: [-20, 20, 0.25] },
    "torque-change": { inertia: [0.1, 10, 0.1], initial: [-20, 20, 0.25], final: [-20, 20, 0.25], time: [0.1, 20, 0.1] },
    conservation: { omega: [1, 8, 0.25], mass: [0, 5, 0.25] },
  };
  const [min, max, step] = overrides[type]?.[key] ?? ranges[key];
  return { min, max, step };
}

function Slider({
  id, label, value, unit, min, max, step, help, onChange,
}: {
  id: string; label: string; value: number; unit: string; min: number; max: number;
  step: number; help: string; onChange: (value: number) => void;
}) {
  const decimals = (String(step).split(".")[1] ?? "").length;
  const displayedValue = id.endsWith("-axis") ? (value > 0.5 ? "End" : "Centre") : `${value.toFixed(decimals)} ${unit}`;
  return (
    <div className="control-row">
      <label className="control-label" htmlFor={id}>
        <span><b>{label}</b><small>{help}</small></span>
        <output htmlFor={id}>{displayedValue}</output>
      </label>
      <input id={id} name={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={displayedValue} />
      <div className="range-limits" aria-hidden="true"><span>{id.endsWith("-axis") ? "Centre" : min}</span><span>{id.endsWith("-axis") ? "End" : `${max} ${unit}`}</span></div>
    </div>
  );
}

function Stage({ sim, values, time }: { sim: Simulation; values: Values; time: number }) {
  const cx = 250, cy = 220;
  const angle = (rate: number, phase = 0) => (time * rate + phase) % (Math.PI * 2);
  const label = (x: number, y: number, text: string, color = "#dcecff") =>
    <text x={x} y={y} textAnchor="middle" fill={color} className="stage-label">{text}</text>;
  const arrow = (x1: number, y1: number, x2: number, y2: number, color: string, id: string, width = 4) =>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} markerEnd={`url(#${id})`} />;

  const content = (() => {
    if (sim.type === "kinematics") {
      const theta = angle(values.omega), radius = 60 + values.radius * 70;
      const x = cx + radius * Math.cos(theta), y = cy + radius * Math.sin(theta);
      const tangent = Math.min(74, 25 + values.radius * values.omega * 4);
      return <>
        <circle cx={cx} cy={cy} r={radius} className="orbit-line" />
        <line x1={cx} y1={cy} x2={x} y2={y} className="radius-line" />
        <circle cx={x} cy={y} r="18" className="moving-mass" />
        {arrow(x, y, x - Math.sin(theta) * tangent, y + Math.cos(theta) * tangent, "#64dfb4", "arrow-velocity")}
        {arrow(x, y, x + (cx - x) * 0.38, y + (cy - y) * 0.38, "#f18b82", "arrow-acceleration")}
        {label(250, 64, `v = ${(values.radius * values.omega).toFixed(2)} m/s`, "#64dfb4")}
        {label(250, 388, "Green: tangential velocity  ·  Coral: inward acceleration")}
        <text x={cx + radius * 0.53} y={cy - 10} fill="#67e8f9" className="stage-label" textAnchor="start">r = {values.radius.toFixed(2)} m</text>
      </>;
    }
    if (sim.type === "energy") {
      const theta = angle(values.omega), x = cx + 84 * Math.cos(theta), y = cy + 84 * Math.sin(theta);
      const total = 0.5 * values.inertia * values.omega ** 2;
      return <>
        <circle cx={cx} cy={cy} r="132" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="112" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1={cx - 98} y1={cy} x2={cx + 98} y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={x} cy={y} r="15" className="moving-mass" /><circle cx={cx} cy={cy} r="16" className="flywheel-hub" />
        </g>
        {label(250, 70, `Rotating flywheel · ω = ${values.omega.toFixed(1)} rad/s`)}
        <rect x="105" y="330" width="290" height="12" rx="6" className="energy-track" />
        <rect x="105" y="330" width={Math.max(3, Math.min(290, 290 * total / 1000))} height="12" rx="6" className="energy-total" />
        {label(250, 375, `Rotational kinetic energy = ${total.toFixed(2)} J`)}
        {label(250, 402, "Energy scale: 0–1000 J  ·  KE increases with ω²", "#9fb3c3")}
      </>;
    }
    if (sim.type === "gyration") {
      const k = Math.sqrt(values.inertia / values.mass), radius = 38 + k * 20, phase = angle(1.6);
      return <>
        <circle cx={cx} cy={cy} r="11" className="axis-point" /><circle cx={cx} cy={cy} r={radius} className="gyration-ring" />
        {[0, 1, 2, 3].map((i) => {
          const a = phase + i * Math.PI / 2;
          return <circle key={i} cx={cx + radius * Math.cos(a)} cy={cy + radius * Math.sin(a)} r="13" className="gyration-mass" />;
        })}
        <line x1={cx} y1={cy} x2={cx + radius} y2={cy} className="radius-line" />
        {label(250, 70, `Radius of gyration K = ${k.toFixed(3)} m`, "#67e8f9")}
        {label(250, 380, "K is the equivalent distance of the mass from the axis")}
        {label(250, 405, `I = MK² = ${values.inertia.toFixed(2)} kg·m²`, "#9fb3c3")}
      </>;
    }
    if (sim.type === "rod") {
      const end = values.axis > 0.5, pivot = end ? 105 : cx;
      const theta = Math.sin(angle(1.15)) * 23;
      const rodLength = 90 + (values.length - 0.2) / 4.8 * 240;
      const rodStart = end ? pivot : pivot - rodLength / 2;
      const inertia = values.mass * values.length ** 2 * (end ? 1 / 3 : 1 / 12);
      return <>
        <ellipse cx="250" cy="355" rx="180" ry="20" className="stage-shadow" />
        <g className="rotating-rod" transform={`rotate(${theta} ${pivot} 220)`}>
          <rect x={rodStart} y="205" width={rodLength} height="30" rx="10" className="wood-rod" />
          {[1, 2, 3, 4, 5].map((i) => {
            const x = rodStart + rodLength * i / 6;
            return <line key={i} x1={x} y1="208" x2={x} y2="232" className="wood-mark" />;
          })}
        </g>
        <circle cx={pivot} cy="220" r="18" className="pivot" />
        {arrow(pivot + 28, 220, pivot + 28, 165, "#64dfb4", "arrow-velocity", 3)}
        {label(250, 72, end ? "Pivot at one end" : "Pivot through the centre")}
        {label(250, 390, `I = ${end ? "ML²/3" : "ML²/12"} = ${inertia.toFixed(3)} kg·m²`, "#67e8f9")}
        {label(250, 414, "Uniform wooden rod  ·  pivot marked in cyan", "#9fb3c3")}
      </>;
    }
    if (sim.type === "conservation") {
      const d = values.distance / 0.7, inertia = 1.2 + 2 * values.mass * values.distance ** 2;
      const refI = 1.2 + 2 * values.mass * 0.49, omega = refI * values.omega / inertia;
      const arm = 36 + d * 76, rotation = angle(omega * 0.45);
      return <>
        <ellipse cx="250" cy="358" rx="165" ry="23" className="stage-shadow" />
        <circle cx="250" cy="237" r="125" className="orbit-line" />
        <g className="skater-rotation" style={{ transform: `rotate(${rotation * 180 / Math.PI}deg)` }}>
          <path d="M220 310 L205 350 M280 310 L295 350" className="skater-leg" />
          <ellipse cx="250" cy="284" rx="51" ry="16" className="skater-seat" />
          <path d="M225 270 C211 220 220 176 250 170 C280 176 289 220 275 270Z" className="skater-body" />
          <circle cx="250" cy="144" r="29" className="skater-head" />
          <path d={`M226 197 L${250 - arm} 225 M274 197 L${250 + arm} 225`} className="skater-arm" />
          <circle cx={250 - arm} cy="225" r="19" className="hand-weight" /><circle cx={250 + arm} cy="225" r="19" className="hand-weight" />
        </g>
        {label(250, 52, `Angular momentum L = ${(refI * values.omega).toFixed(2)} kg·m²/s`, "#67e8f9")}
        {label(250, 390, `I = ${inertia.toFixed(2)} kg·m²   ·   ω = ${omega.toFixed(2)} rad/s`)}
        {label(250, 414, "Move weights inward: lower I, faster spin", "#9fb3c3")}
      </>;
    }
    if (sim.type === "torque-change") {
      const cycle = (time % (values.time * 2)) / values.time, progress = cycle <= 1 ? cycle : 2 - cycle;
      const currentOmega = values.initial + (values.final - values.initial) * progress;
      const theta = angle(currentOmega * 0.35);
      const torque = values.inertia * (values.final - values.initial) / values.time;
      return <>
        <circle cx="250" cy="220" r="115" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx="250" cy="220" r="94" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="165" y1="220" x2="335" y2="220" className="spoke" transform={`rotate(${deg} 250 220)`} />)}
          <circle cx="250" cy="220" r="16" className="flywheel-hub" />
        </g>
        {arrow(250, 220, torque >= 0 ? 390 : 110, 220, "#f18b82", "arrow-torque", 5)}
        {label(250, 66, `ω changes ${values.initial.toFixed(1)} → ${values.final.toFixed(1)} rad/s`)}
        {label(250, 386, `τ = ΔL/Δt = ${torque.toFixed(2)} N·m`, "#f18b82")}
        {label(250, 412, "Net torque changes angular momentum over time", "#9fb3c3")}
      </>;
    }
    const rate = sim.type === "momentum" ? values.omega : sim.type === "power" ? values.angle * Math.PI / (180 * values.time) : 2.4;
    const theta = angle(rate), radius = sim.type === "torque" ? 126 : 144;
    const x = cx + radius * Math.cos(theta), y = cy + radius * Math.sin(theta);
    if (sim.type === "power") {
      const theta = angle(rate);
      return <>
        <circle cx={cx} cy={cy} r="126" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="102" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="148" y1={cy} x2="352" y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={cx} cy={cy} r="17" className="flywheel-hub" />
        </g>
        {arrow(cx + 86, cy - 78, cx + 132, cy - 119, "#f18b82", "arrow-torque", 4)}
        {label(250, 68, `θ = ${values.angle.toFixed(0)}° over ${values.time.toFixed(1)} s`)}
        {label(250, 390, `W = ${ (values.torque * values.angle * Math.PI / 180).toFixed(2) } J  ·  P = ${ (values.torque * values.angle * Math.PI / 180 / values.time).toFixed(2) } W`, "#67e8f9")}
        {label(250, 414, "Coral: applied torque  ·  wheel turns through the set angle", "#9fb3c3")}
      </>;
    }
    if (sim.type === "torque") {
      const theta = (0.5 * values.torque / values.inertia * time ** 2) % (Math.PI * 2);
      const radius = values.radius * 45;
      return <>
        <circle cx={cx} cy={cy} r={radius} className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="102" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="148" y1={cy} x2="352" y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={cx} cy={cy} r="17" className="flywheel-hub" />
        </g>
        {arrow(345, 207, 420, 145, "#f18b82", "arrow-torque", 5)}
        {label(382, 122, `τ = ${values.torque.toFixed(1)} N·m`, "#f18b82")}
        <line x1={cx} y1={cy} x2={cx + radius * Math.cos(theta)} y2={cy + radius * Math.sin(theta)} className="radius-line" />
        <circle cx={cx + radius * Math.cos(theta)} cy={cy + radius * Math.sin(theta)} r="9" className="moving-mass" />
        {label(250, 390, `α = ${(values.torque / values.inertia).toFixed(2)} rad/s²  ·  r = ${values.radius.toFixed(2)} m`)}
      </>;
    }
    return <>
      <circle cx={cx} cy={cy} r={radius} className="orbit-line" /><circle cx={cx} cy={cy} r="17" className="axis-point" />
      <line x1={cx} y1={cy} x2={x} y2={y} className="radius-line" /><circle cx={x} cy={y} r="18" className="moving-mass" />
      {arrow(cx + 40, cy - 105, cx + 130, cy - 105, "#64dfb4", "arrow-velocity")}
      {label(250, 390, `L = Iω = ${(values.inertia * values.omega).toFixed(2)} kg·m²/s`)}
      {label(250, 414, "Green arrow: angular momentum direction", "#9fb3c3")}
    </>;
  })();

  return (
    <svg className="lab-stage" viewBox="0 0 500 440" role="img" aria-labelledby="stage-title stage-description">
      <title id="stage-title">{sim.title} experiment stage</title>
      <desc id="stage-description">{sim.summary} Colored arrows identify the motion or force described in the measurements.</desc>
      <defs>
        <radialGradient id="stage-background"><stop offset="0" stopColor="#173657" /><stop offset="1" stopColor="#091525" /></radialGradient>
        <marker id="arrow-velocity" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#64dfb4" /></marker>
        <marker id="arrow-acceleration" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#f18b82" /></marker>
        <marker id="arrow-torque" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#f18b82" /></marker>
      </defs>
      <rect width="500" height="440" fill="url(#stage-background)" /><path d="M0 360 H500" className="stage-ground" />
      {content}
    </svg>
  );
}

export default function SimulationLab({ sim }: { sim: Simulation }) {
  const [values, setValues] = useState<Values>(defaults[sim.type]);
  const [running, setRunning] = useState(true);
  const [stageTime, setStageTime] = useState(0);
  const [guidance, setGuidance] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);
  const elapsed = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!running || reducedMotion) return;
    let frame = 0, previous = 0, lastUpdate = 0;
    const tick = (now: number) => {
      if (document.visibilityState === "visible") {
        if (previous) elapsed.current += Math.min((now - previous) / 1000, 0.05);
        if (now - lastUpdate >= 33) {
          setStageTime(elapsed.current);
          lastUpdate = now;
        }
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, reducedMotion]);

  useEffect(() => {
    const next = { ...defaults[sim.type] }, query = new URLSearchParams(window.location.search);
    Object.keys(next).forEach((key) => {
      const range = getRange(sim.type, key), raw = query.get(key), value = raw === null ? NaN : Number(raw);
      if (Number.isFinite(value)) next[key] = Math.min(range.max, Math.max(range.min, value));
    });
    setValues(next);
    elapsed.current = 0;
    setStageTime(0);
  }, [sim.type]);

  const updateUrl = (nextValues: Values) => {
    const query = new URLSearchParams();
    Object.entries(nextValues).forEach(([key, value]) => {
      if (value !== defaults[sim.type][key]) query.set(key, String(value));
    });
    const encoded = query.toString();
    window.history.replaceState(null, "", encoded ? `?${encoded}` : window.location.pathname);
  };

  const set = (key: string, value: number) => {
    const next = { ...values, [key]: value };
    setValues(next);
    updateUrl(next);
  };
  const readouts = useMemo(() => calculateReadouts(sim.type, values), [sim.type, values]);
  const guides = getGuidance(sim.type);
  const variables = getVariables();
  const reset = () => {
    const next = { ...defaults[sim.type] };
    setValues(next);
    updateUrl(next);
    elapsed.current = 0;
    setStageTime(0);
    setGuidance(0);
  };
  const share = async () => {
    setShareError("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setShareError("Clipboard access is unavailable. Copy the URL from your browser address bar.");
    }
  };

  return (
    <section className="lab-shell" aria-labelledby="lab-heading">
      <header className="lab-title">
        <div className="lab-title-copy"><span className="simulation-id">CHAPTER 1 · {sim.id}</span><h1 id="lab-heading">{sim.title}</h1></div>
        <div className="lab-actions">
          {reducedMotion
            ? <button type="button" className="control-button primary-control" onClick={() => { elapsed.current += 0.25; setStageTime(elapsed.current); }}>Advance ¼ s</button>
            : <button type="button" className="control-button primary-control" onClick={() => setRunning((value) => !value)} aria-pressed={running} aria-label={running ? "Pause simulation" : "Play simulation"}><span aria-hidden="true">{running ? "Ⅱ" : "▶"}</span>{running ? "Pause" : "Play"}</button>}
          <button type="button" className="control-button" onClick={reset}>Reset</button>
          <button type="button" className="control-button share-button" onClick={share} aria-live="polite">{copied ? "Link copied" : "Share state"}</button>
        </div>
      </header>
      {shareError && <p className="motion-notice" role="status">{shareError}</p>}
      {reducedMotion && <p className="motion-notice" role="status">Reduced motion is enabled. Use “Advance ¼ s” to move the experiment step by step.</p>}

      <div className="lab-layout">
        <div className="experiment-column">
          <div className="stage-heading"><div><h2>Experiment</h2><p>Watch the model. Use the color key to read each force and motion arrow.</p></div><span className={`run-status ${running && !reducedMotion ? "is-running" : ""}`}><i />{running && !reducedMotion ? "Running" : reducedMotion ? "Step mode" : "Paused"}</span></div>
          <div className="stage-card"><Stage sim={sim} values={values} time={stageTime} /></div>
          <div className="stage-legend" aria-label="Visual legend"><span><i className="legend-amber" /> Moving mass / object</span><span><i className="legend-cyan" /> Axis / radius</span><span><i className="legend-green" /> Velocity / momentum</span><span><i className="legend-coral" /> Force / acceleration</span></div>
          <div className="readout-heading"><h2>Live measurements</h2><p>Each value updates when you change a control.</p></div>
          <div className="readout-strip" aria-live="polite">{readouts.map((item) => <div className="readout-card" key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div>)}</div>
          <section className="guided-card" aria-labelledby="guided-heading">
            <div className="guided-head"><div><span>Guided exploration</span><h2 id="guided-heading">{guides[guidance].title}</h2></div><b>{guidance + 1} of {guides.length}</b></div>
            <p>{guides[guidance].prompt}</p>
            <div className="guided-actions"><button type="button" disabled={guidance === 0} onClick={() => setGuidance((value) => value - 1)}>Previous prompt</button><button type="button" disabled={guidance === guides.length - 1} onClick={() => setGuidance((value) => value + 1)}>Next prompt</button></div>
          </section>
        </div>

        <aside className="control-panel" aria-label="Simulation controls">
          <div className="panel-head"><div><h2>Change a variable</h2><p>Drag a slider or focus it and use arrow keys.</p></div></div>
          {Object.keys(values).map((key) => {
            const variable = variables[key], range = getRange(sim.type, key);
            return <Slider key={key} id={`${sim.id.replaceAll(".", "-")}-${key}`} label={variable.label} value={values[key]} unit={variable.unit} min={range.min} max={range.max} step={range.step} help={variable.help} onChange={(value) => set(key, value)} />;
          })}
          <div className="formula-panel"><span>Physics relationship</span><strong>{sim.formula}</strong><p>{getFormulaExplanation(sim.type)}</p></div>
          <div className="prediction-panel"><span>Make a prediction</span><p>{getPrediction(sim.type)}</p></div>
          <p className="source-note">Physics model based on CDC Grade 12 Physics, Chapter 1. Values use SI units.</p>
        </aside>
      </div>
    </section>
  );
}

function getVariables(): Record<string, { label: string; unit: string; help: string }> {
  return {
    radius: { label: "Radius, r", unit: "m", help: "Distance from the rotation axis" },
    omega: { label: "Angular velocity, ω", unit: "rad/s", help: "How quickly the object rotates" },
    inertia: { label: "Moment of inertia, I", unit: "kg·m²", help: "Resistance to angular acceleration" },
    mass: { label: "Mass, M", unit: "kg", help: "Total mass of the rotating body" },
    length: { label: "Rod length, L", unit: "m", help: "Length of the uniform rod" },
    axis: { label: "Rotation axis", unit: "", help: "Centre or end of the rod" },
    torque: { label: "Torque, τ", unit: "N·m", help: "Turning effect applied to the wheel" },
    angle: { label: "Angular displacement, θ", unit: "°", help: "Angle turned by the wheel" },
    time: { label: "Elapsed time, t", unit: "s", help: "Time taken for the rotation" },
    initial: { label: "Initial angular velocity, ω₁", unit: "rad/s", help: "Angular velocity before torque acts" },
    final: { label: "Final angular velocity, ω₂", unit: "rad/s", help: "Angular velocity after torque acts" },
    distance: { label: "Weight distance, d", unit: "m", help: "Distance of each weight from the axis" },
  };
}

function calculateReadouts(type: Simulation["type"], v: Values) {
  if (type === "kinematics") return [
    { label: "Linear velocity, v", value: `${(v.radius * v.omega).toFixed(2)} m/s`, detail: "Speed along the circular path" },
    { label: "Centripetal acceleration, a", value: `${(v.radius * v.omega ** 2).toFixed(2)} m/s²`, detail: "Acceleration directed toward the axis" },
  ];
  if (type === "energy") return [
    { label: "Rotational kinetic energy, KE", value: `${(0.5 * v.inertia * v.omega ** 2).toFixed(2)} J`, detail: "Energy stored in the rotating wheel" },
    { label: "Angular momentum, L", value: `${(v.inertia * v.omega).toFixed(2)} kg·m²/s`, detail: "Rotational momentum about the axis" },
  ];
  if (type === "gyration") return [
    { label: "Radius of gyration, K", value: `${Math.sqrt(v.inertia / v.mass).toFixed(3)} m`, detail: "Equivalent distance of the mass from the axis" },
    { label: "Moment of inertia, I", value: `${v.inertia.toFixed(2)} kg·m²`, detail: "Resistance to change in rotation" },
  ];
  if (type === "rod") {
    const i = v.mass * v.length ** 2 * (v.axis > 0.5 ? 1 / 3 : 1 / 12);
    return [
      { label: "Moment of inertia, I", value: `${i.toFixed(3)} kg·m²`, detail: v.axis > 0.5 ? "Axis through one end" : "Axis through the centre" },
      { label: "Radius of gyration, K", value: `${Math.sqrt(i / v.mass).toFixed(3)} m`, detail: "Equivalent mass-distribution radius" },
    ];
  }
  if (type === "torque") {
    const alpha = v.torque / v.inertia;
    return [
      { label: "Angular acceleration, α", value: `${alpha.toFixed(2)} rad/s²`, detail: "Rate of change of angular velocity" },
      { label: "Tangential acceleration, a", value: `${(alpha * v.radius).toFixed(2)} m/s²`, detail: "Linear acceleration at the selected radius" },
    ];
  }
  if (type === "power") {
    const theta = v.angle * Math.PI / 180, work = v.torque * theta;
    return [
      { label: "Angular displacement, θ", value: `${theta.toFixed(2)} rad`, detail: `${v.angle.toFixed(0)} degrees turned` },
      { label: "Work, W = τθ", value: `${work.toFixed(2)} J`, detail: "Energy transferred by torque" },
      { label: "Average power, P", value: `${(work / v.time).toFixed(2)} W`, detail: "Work transferred per second" },
    ];
  }
  if (type === "momentum") return [
    { label: "Angular momentum, L", value: `${(v.inertia * v.omega).toFixed(2)} kg·m²/s`, detail: "Direction follows the right-hand rule" },
    { label: "Rotational kinetic energy, KE", value: `${(0.5 * v.inertia * v.omega ** 2).toFixed(2)} J`, detail: "Energy stays non-negative for either direction" },
  ];
  if (type === "torque-change") {
    const delta = v.inertia * (v.final - v.initial);
    return [
      { label: "Change in angular momentum, ΔL", value: `${delta.toFixed(2)} kg·m²/s`, detail: "Final minus initial angular momentum" },
      { label: "Average torque, τ", value: `${(delta / v.time).toFixed(2)} N·m`, detail: "Angular momentum change per second" },
    ];
  }
  const i = 1.2 + 2 * v.mass * v.distance ** 2, ref = 1.2 + 2 * v.mass * 0.49;
  return [
    { label: "Moment of inertia, I", value: `${i.toFixed(2)} kg·m²`, detail: "Falls when the weights move inward" },
    { label: "Angular velocity, ω", value: `${(ref * v.omega / i).toFixed(2)} rad/s`, detail: "Rises as moment of inertia falls" },
    { label: "Angular momentum, L", value: `${(ref * v.omega).toFixed(2)} kg·m²/s`, detail: "Constant when external torque is zero" },
  ];
}

function getFormulaExplanation(type: Simulation["type"]) {
  const text: Record<Simulation["type"], string> = {
    kinematics: "Tangential speed is radius times angular speed. Centripetal acceleration points toward the axis.",
    energy: "Rotational kinetic energy depends on inertia and the square of angular speed.",
    gyration: "K is the distance where all mass could be concentrated to give the same inertia.",
    rod: "A rod resists rotation more about its end than about an axis through its centre.",
    torque: "For the same torque, a smaller moment of inertia gives greater angular acceleration.",
    power: "Torque transfers energy through angular displacement; power is work per unit time.",
    momentum: "Angular momentum is the product of moment of inertia and angular velocity.",
    "torque-change": "Net torque is the change in angular momentum divided by elapsed time.",
    conservation: "With no external torque, angular momentum stays constant as inertia and spin change.",
  };
  return text[type];
}

function getPrediction(type: Simulation["type"]) {
  const text: Record<Simulation["type"], string> = {
    kinematics: "If angular speed doubles, what happens to linear speed and centripetal acceleration?",
    energy: "If angular speed doubles at fixed inertia, how many times greater is the rotational energy?",
    gyration: "Move mass farther from the axis. What happens to the radius of gyration?",
    rod: "Move the pivot from the centre to the end. Which position has greater inertia?",
    torque: "Keep torque fixed and increase inertia. Predict angular acceleration.",
    power: "Keep work fixed and increase elapsed time. What happens to average power?",
    momentum: "Reverse rotation. Which quantity changes sign: angular momentum or kinetic energy?",
    "torque-change": "Keep the angular momentum change fixed and increase time. What happens to torque?",
    conservation: "Move weights inward. Predict spin rate while angular momentum is conserved.",
  };
  return text[type];
}

function getGuidance(type: Simulation["type"]) {
  const prompts: Record<Simulation["type"], { title: string; prompt: string }[]> = {
    kinematics: [
      { title: "Compare two radii", prompt: "Keep angular speed fixed. Increase radius and compare linear speed and centripetal acceleration." },
      { title: "Double angular speed", prompt: "Keep radius fixed and double angular speed. Speed doubles; centripetal acceleration increases fourfold." },
      { title: "Read the arrows", prompt: "Follow the green velocity arrow. The coral acceleration arrow always points inward." },
    ],
    energy: [
      { title: "Change angular speed", prompt: "Double angular speed at fixed inertia. Compare energy before and after." },
      { title: "Change inertia", prompt: "Keep angular speed fixed and increase inertia. Observe rotational energy increase." },
      { title: "Explain the square", prompt: "Use the equation to explain why a small speed increase can produce a larger energy increase." },
    ],
    gyration: [
      { title: "Move mass outward", prompt: "Increase inertia at fixed mass. The orbit represents the radius of gyration." },
      { title: "Change total mass", prompt: "Increase mass at fixed inertia. Observe the equivalent radius change." },
      { title: "Connect the equation", prompt: "Check that I = MK² reproduces the moment of inertia you entered." },
    ],
    rod: [
      { title: "Set the centre pivot", prompt: "Start with the pivot through the centre. Observe the rod’s rotation axis." },
      { title: "Move the axis to the end", prompt: "Change the axis position and compare the inertia for the same rod." },
      { title: "Change rod length", prompt: "Increase length. Moment of inertia depends on the square of length." },
    ],
    torque: [
      { title: "Apply torque", prompt: "Increase torque at fixed inertia. Watch the wheel accelerate more quickly." },
      { title: "Change inertia", prompt: "Increase inertia at fixed torque. Predict the angular acceleration." },
      { title: "Compare radius", prompt: "Choose a point farther from the axis. Its tangential acceleration is αr." },
    ],
    power: [
      { title: "Turn through an angle", prompt: "Increase angular displacement at constant torque. Work increases with the angle." },
      { title: "Change the time", prompt: "Keep work fixed and increase time. Average power decreases." },
      { title: "Check units", prompt: "Torque in N·m times angle in radians gives work in joules." },
    ],
    momentum: [
      { title: "Increase angular speed", prompt: "Keep inertia fixed and increase angular speed. Angular momentum increases proportionally." },
      { title: "Reverse rotation", prompt: "Move angular velocity through zero. Angular momentum changes direction; kinetic energy stays non-negative." },
      { title: "Change inertia", prompt: "Increase inertia at fixed angular velocity and compare angular momentum." },
    ],
    "torque-change": [
      { title: "Increase the change", prompt: "Increase the difference between final and initial angular velocity." },
      { title: "Allow more time", prompt: "For the same angular momentum change, increase time. Average torque becomes smaller." },
      { title: "Compare directions", prompt: "If final angular velocity is lower, average torque has the opposite sign." },
    ],
    conservation: [
      { title: "Pull weights inward", prompt: "Reduce weight distance. Inertia decreases and the skater speeds up." },
      { title: "Watch angular momentum", prompt: "Change arm position. Angular velocity changes while angular momentum stays constant." },
      { title: "Extend the weights", prompt: "Move weights back out. Inertia rises and spin slows toward its reference value." },
    ],
  };
  return prompts[type];
}
