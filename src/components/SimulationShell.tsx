"use client";

/**
 * Shared PhET-style simulation shell (Phase 0 template v1).
 * Provides: stage canvas, generated controls, live formula companion (KaTeX),
 * guided-experiment player, presentation mode, shareable state links.
 * Per-simulation content plugs in via DEMO_DEFS-shaped definitions.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import katex from "katex";
import "katex/dist/katex.min.css";
import { SIM_DEFS, type SimulationDef } from "@/lib/simulation-defs";

const ThreeSkaterStage = dynamic(() => import("./ThreeSkaterStage"), { ssr: false });

type Params = Record<string, number>;

function clampToDef(def: SimulationDef, raw: Partial<Params>): Params {
  const out: Params = {};
  for (const p of def.params) {
    const v = raw[p.key];
    out[p.key] = typeof v === "number" && Number.isFinite(v)
      ? Math.min(p.max, Math.max(p.min, v))
      : p.default;
  }
  return out;
}

export default function SimulationShell({ number, title }: { number: string; title: string }) {
  const def = SIM_DEFS[number];
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paramsRef = useRef<Params>({});
  const angleRef = useRef(0);
  const [params, setParams] = useState<Params>(() =>
    def ? Object.fromEntries(def.params.map((p) => [p.key, p.default])) : {},
  );
  const [playing, setPlaying] = useState(true);
  const [presentation, setPresentation] = useState(false);
  const [linkNote, setLinkNote] = useState("");
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [shareStateReady, setShareStateReady] = useState(false);

  // Initialise state from shareable URL params (Phase 0: window only, no SSR suspense).
  useEffect(() => {
    if (!def) return;
    const qs = new URLSearchParams(window.location.search);
    const raw: Partial<Params> = {};
    for (const p of def.params) {
      const v = qs.get(p.key);
      if (v !== null) {
        const parsed = Number.parseFloat(v);
        if (Number.isFinite(parsed)) raw[p.key] = parsed;
      }
    }
    if (Object.keys(raw).length) setParams(clampToDef(def, raw));
    setShareStateReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def]);

  // Keep paramsRef fresh for the animation loop without restarting it.
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  // Reflect non-default params into the URL so links are shareable.
  useEffect(() => {
    if (!def || !shareStateReady) return;
    const qs = new URLSearchParams();
    for (const p of def.params) {
      if (params[p.key] !== p.default) qs.set(p.key, String(params[p.key]));
    }
    const q = qs.toString();
    window.history.replaceState(null, "", q ? `${window.location.pathname}?${q}` : window.location.pathname);
  }, [def, params, shareStateReady]);

  // Demo stage (Phase 0): rotating point — replaced by real sims in Phase 1.
  useEffect(() => {
    if (!def || number !== "1.1.1") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = paramsRef.current;
      if (playing) angleRef.current += (p.omega_rad_s ?? 0) * dt;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) / 2 - 46;
      const rPx = maxR * ((p.radius_m ?? 0.5) / 2);
      const a = angleRef.current;
      const px = cx + rPx * Math.cos(a);
      const py = cy + rPx * Math.sin(a);
      ctx.strokeStyle = "#1e3a5c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      // Tangent velocity arrow
      const v = (p.radius_m ?? 0) * (p.omega_rad_s ?? 0);
      const tx = -Math.sin(a);
      const ty = Math.cos(a);
      const len = Math.min(90, 26 + v * 7);
      ctx.strokeStyle = "#34d399";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + tx * len, py + ty * len);
      ctx.stroke();
      // Swept arc (recent angular displacement) + ghost inner point (r/2, same ω).
      ctx.strokeStyle = "#9db8d6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, a - 1.1, a);
      ctx.stroke();
      const gx = cx + (rPx / 2) * Math.cos(a);
      const gy = cy + (rPx / 2) * Math.sin(a);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + tx * len * 0.5, gy + ty * len * 0.5);
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(gx, gy, 5, 0, Math.PI * 2);
      ctx.fill();
      // Centripetal arrow: point -> centre.
      const ac = (p.radius_m ?? 0) * (p.omega_rad_s ?? 0) ** 2;
      const clen = Math.min(80, 18 + ac * 1.6);
      const ux = (cx - px) / Math.max(1, rPx);
      const uy = (cy - py) / Math.max(1, rPx);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + ux * clen, py + uy * clen);
      ctx.stroke();
      ctx.fillStyle = "#f87171";
      ctx.font = "13px system-ui, sans-serif";
      ctx.fillText(`a_c=${ac.toFixed(2)} m/s²`, px + ux * clen + 6, py + uy * clen);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9db8d6";
      ctx.font = "14px system-ui, sans-serif";
      ctx.fillText(`r = ${(p.radius_m ?? 0).toFixed(2)} m`, cx + 10, cy - 10);
      ctx.fillStyle = "#34d399";
      ctx.fillText(`v = ${v.toFixed(2)} m/s`, px + tx * len + 8, py + ty * len);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [def, number, playing]);

  // Chapter 1 generic 2D stages for the remaining rotational-motion simulations.
  useEffect(() => {
    if (!def || def.renderer !== "canvas2d" || number === "1.1.1") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = paramsRef.current;
      if (playing) angleRef.current += dt * (number === "1.7.1" ? (p.omega_rad_s ?? 0) : 1.5);

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;

      ctx.strokeStyle = "#1e3a5c";
      ctx.fillStyle = "#9db8d6";
      ctx.font = "14px system-ui, sans-serif";

      if (number === "1.3.1") {
        const k = Math.sqrt((p.inertia_kgm2 ?? 0.01) / (p.mass_kg ?? 1));
        const r = Math.min(w, h) * 0.18 * Math.min(1.8, k);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(cx + r, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r, cy);
        ctx.stroke();
        ctx.fillStyle = "#9db8d6";
        ctx.fillText(`K = ${k.toFixed(3)} m`, cx - 45, cy + r + 30);
      } else if (number === "1.4.1") {
        const endAxis = (p.axis_mode ?? 0) >= 0.5;
        const rodLength = Math.min(w * 0.7, h * 0.65);
        const pivotX = endAxis ? cx - rodLength / 2 : cx;
        ctx.save();
        ctx.translate(pivotX, cy);
        ctx.rotate(angleRef.current * 0.25);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(endAxis ? rodLength : rodLength / 2, 0);
        if (!endAxis) {
          ctx.moveTo(0, 0);
          ctx.lineTo(-rodLength / 2, 0);
        }
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#f87171";
        ctx.beginPath();
        ctx.arc(pivotX, cy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#9db8d6";
        ctx.fillText(endAxis ? "Axis at one end" : "Axis through centre", cx - 65, cy + rodLength / 2 + 32);
      } else {
        const radius = Math.min(w, h) * 0.28;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleRef.current);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-radius, 0);
        ctx.lineTo(radius, 0);
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(radius, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#9db8d6";

        if (number === "2.3.3") {
          const length = Math.min(h * 0.45, w * 0.32);
          const angle = (p.angle_deg ?? 5) * Math.PI / 180 * Math.sin(angleRef.current);
          const bx = cx + length * Math.sin(angle);
          const by = cy - length * Math.cos(angle) + h * 0.18;
          ctx.clearRect(0, 0, w, h);
          ctx.strokeStyle = "#1e3a5c";
          ctx.beginPath();
          ctx.arc(cx, cy - length + h * 0.18, 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy - length + h * 0.18);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(bx, by, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#9db8d6";
          ctx.fillText(`θ = ${(angle * 180 / Math.PI).toFixed(1)}°`, cx - 40, h - 18);
        } else if (number === "2.1.1") {
          const y = (p.amplitude_m ?? 0) * Math.sin((p.omega_rad_s ?? 0) * (p.time_s ?? 0));
          const px = cx + y / Math.max(0.1, p.amplitude_m ?? 1) * radius;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(px, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#9db8d6";
          ctx.fillText(`y = ${y.toFixed(3)} m`, cx - 55, cy + radius + 30);
        } else if (number === "2.2") {
          const y = Math.min(p.amplitude_m ?? 0.5, Math.max(-(p.amplitude_m ?? 0.5), p.displacement_m ?? 0));
          const pe = 0.5 * (p.mass_kg ?? 1) * (p.omega_rad_s ?? 1) ** 2 * y * y;
          const total = 0.5 * (p.mass_kg ?? 1) * (p.omega_rad_s ?? 1) ** 2 * (p.amplitude_m ?? 0.5) ** 2;
          ctx.fillStyle = "#34d399";
          ctx.fillRect(cx - radius, cy + radius + 45, radius * 2 * pe / Math.max(total, 0.001), 8);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(cx - radius, cy + radius + 58, radius * 2 * (total - pe) / Math.max(total, 0.001), 8);
          ctx.fillStyle = "#9db8d6";
          ctx.fillText("PE (green) / KE (cyan)", cx - 75, cy + radius + 82);
        } else if (number === "1.2") {
          const ke = 0.5 * (p.inertia_kgm2 ?? 0) * (p.omega_rad_s ?? 0) ** 2;
          ctx.fillText(`KE = ${ke.toFixed(2)} J`, cx - 55, cy + radius + 30);
        } else if (number === "2.5") {
          const mismatch = Math.abs((p.driving_hz ?? 0) - (p.natural_hz ?? 0));
          const response = 1 / Math.sqrt(mismatch ** 2 + (p.damping ?? 0.2) ** 2);
          ctx.fillText(`Relative response = ${response.toFixed(2)}`, cx - 85, cy + radius + 30);
        } else if (number === "1.5") {
          const alpha = (p.torque_nm ?? 0) / (p.inertia_kgm2 ?? 1);
          ctx.fillText(`α = ${alpha.toFixed(2)} rad/s²`, cx - 70, cy + radius + 30);
        } else if (number === "1.6") {
          const work = (p.torque_nm ?? 0) * (p.angle_rad ?? 0);
          ctx.fillText(`W = ${work.toFixed(2)} J`, cx - 55, cy + radius + 30);
        } else if (number === "1.7.1") {
          const l = (p.inertia_kgm2 ?? 0) * (p.omega_rad_s ?? 0);
          ctx.fillText(`L = ${l.toFixed(2)} kg·m²/s`, cx - 80, cy + radius + 30);
        } else if (number === "1.7.2") {
          const deltaL = (p.inertia_kgm2 ?? 0) * ((p.omega_final ?? 0) - (p.omega_initial ?? 0));
          ctx.fillText(`ΔL = ${deltaL.toFixed(2)} kg·m²/s`, cx - 80, cy + radius + 30);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [def, number, playing]);

  const outputs = useMemo(() => (def ? def.outputs(params) : []), [def, params]);
  const formulaHtml = useMemo(() => {
    if (!def) return "";
    return katex.renderToString(def.latex(params, outputs), { throwOnError: false, displayMode: true });
  }, [def, params, outputs]);

  const setParam = useCallback(
    (key: string, value: number) => setParams((prev) => {
      if (!Number.isFinite(value)) return prev;
      const param = def?.params.find((p) => p.key === key);
      if (!param) return prev;
      return {
        ...prev,
        [key]: Math.min(param.max, Math.max(param.min, value)),
      };
    }),
    [def],
  );

  const enterPresentation = useCallback(async () => {
    setPresentation(true);
    try {
      await rootRef.current?.requestFullscreen();
    } catch {
      /* Fullscreen API unavailable (e.g. iOS Safari): class-based mode remains. */
    }
  }, []);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setPresentation(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkNote("Share link copied — it restores this exact simulation state.");
    } catch {
      setLinkNote(window.location.href);
    }
  }, []);

  if (!def) {
    return (
      <div className="sim-root" ref={rootRef}>
        <p className="placeholder-note">
          <strong>{number} — {title}</strong>
          <br />
          Simulation under construction. This is the Phase 0 template placeholder
          route; content arrives unit-by-unit per <code>PLAN.md</code> (Unit One first).
        </p>
      </div>
    );
  }

  const currentStep = def.guided[step];
  const check = currentStep?.check;
  const pickedCorrect = picked !== null && check ? picked === check.answerIndex : null;

  return (
    <div className={`sim-root${presentation ? " presentation" : ""}`} ref={rootRef}>
      <div className="sim-grid">
        <section>
          {def.renderer === "three" ? (
            <div className="stage-wrap three-stage">
              <ThreeSkaterStage
                omega={def.stageData?.(params, outputs).omega ?? 0}
                extension={def.stageData?.(params, outputs).extension ?? 0}
                playing={playing}
              />
            </div>
          ) : (
            <div className="stage-wrap">
              <canvas ref={canvasRef} aria-label={`${title} simulation stage`} />
            </div>
          )}
          {def.stageNote ? <p className="hint">{def.stageNote}</p> : null}
          <div className="toolbar">
            <button type="button" onClick={() => setPlaying((v) => !v)}>
              {playing ? "⏸ Pause" : "▶ Play"}
            </button>
            <button
              type="button"
              onClick={() => {
                setParams(clampToDef(def, {}));
                angleRef.current = 0;
              }}
            >
              ↺ Reset
            </button>
            <button type="button" onClick={enterPresentation}>⛶ Presentation</button>
            <button type="button" className="primary" onClick={copyLink}>🔗 Copy share link</button>
          </div>
          {linkNote ? <p className="hint" role="status">{linkNote}</p> : null}
          <div className="readouts" aria-live="polite">
            {outputs.map((o) => (
              <div className="readout" key={o.label}>
                {o.label}: <span className="val">{o.value.toFixed(o.digits)} {o.unit}</span>
              </div>
            ))}
          </div>
        </section>

        <aside className="sim-side">
          <h3 style={{ marginTop: 0 }}>Controls</h3>
          {def.params.map((p) => (
            <div className="control" key={p.key}>
              <label htmlFor={`param-${p.key}`}>
                <span>{p.label}</span>
                <span>
                  <input
                    id={`num-${p.key}`}
                    type="number"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={params[p.key]}
                    onChange={(e) => setParam(p.key, Number.parseFloat(e.target.value))}
                  />{" "}
                  {p.unit}
                </span>
              </label>
              <input
                id={`param-${p.key}`}
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={params[p.key]}
                onChange={(e) => setParam(p.key, Number.parseFloat(e.target.value))}
              />
            </div>
          ))}

          <div className="panel">
            <h3>Formula companion</h3>
            <div className="formula" dangerouslySetInnerHTML={{ __html: formulaHtml }} />
            <p className="hint" style={{ marginBottom: 0 }}>Textbook basis: {def.sourceRef}</p>
          </div>

          {currentStep ? (
            <div className="panel">
              <h3>Guided experiment — step {step + 1} of {def.guided.length}</h3>
              <p>{currentStep.prompt}</p>
              {currentStep.hint ? <p className="hint">Hint: {currentStep.hint}</p> : null}
              {check ? (
                <>
                  <p style={{ fontWeight: 600 }}>{check.question}</p>
                  <div className="check-options">
                    {check.options.map((opt, i) => (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={picked === i}
                        onClick={() => setPicked(i)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {pickedCorrect === true ? <p className="feedback-good">✓ Correct — observe it on the stage, then continue.</p> : null}
                  {pickedCorrect === false ? <p className="feedback-bad">Not quite — try manipulating the controls and check again.</p> : null}
                </>
              ) : null}
              <div className="toolbar">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => { setStep((s) => Math.max(0, s - 1)); setPicked(null); }}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  disabled={step >= def.guided.length - 1}
                  onClick={() => { setStep((s) => Math.min(def.guided.length - 1, s + 1)); setPicked(null); }}
                >
                  Next step →
                </button>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
      {presentation ? (
        <div className="toolbar">
          <button
            type="button"
            onClick={async () => {
              setPresentation(false);
              if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
            }}
          >
            Exit presentation
          </button>
        </div>
      ) : null}
    </div>
  );
}
