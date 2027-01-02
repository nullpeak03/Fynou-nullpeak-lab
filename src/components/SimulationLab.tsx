"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  SKATER_BODY_INERTIA,
  SKATER_REFERENCE_RADIUS,
  angularAcceleration,
  angularAccelerationFromChange,
  angularDisplacementAtTime,
  angularMomentum,
  angularVelocityAtTime,
  averageRotationalPower,
  centripetalAcceleration,
  linearVelocity,
  radiusOfGyration,
  rotationalKineticEnergy,
  rotationalWork,
  rodMomentOfInertia,
  skaterState,
  tangentialAcceleration,
  torqueFromAngularVelocityChange,
} from "@/lib/rotationalPhysics";
import { GUIDED_CHECKS } from "@/lib/guidedChecks";
import LiveGraph from "./LiveGraph";
import FormulaCard from "./formula/FormulaCard";
import { LessonStrip, LessonPager } from "./LessonNav";
import { useMode } from "@/components/portal/Mode";
import { getGraph } from "@/lib/graphs";
import { PRESETS, WORKED_EXAMPLES } from "@/lib/presets";
import { fmt } from "@/lib/format";
import type { Simulation } from "@/lib/simulations";
import { saveLastVisited, usePracticed } from "@/lib/progress";

type Values = Record<string, number>;

const defaults: Record<string, Values> = {
  kinematics: { mode: 0, radius: 0.5, omega: 4, alpha: 2, duration: 5 },
  energy: { inertia: 1.7, omega: 5 },
  gyration: { mass: 3, inertia: 1.69 },
  rod: { mass: 3, length: 1.3, axis: 0 },
  torque: { torque: 11.76, inertia: 0.96, radius: 1.2, time: 2 },
  power: { torque: 1270, angle: 360, time: 1 },
  momentum: { inertia: 3, omega: 4 },
  "torque-change": { inertia: 3, initial: 4, final: 8, time: 2 },
  conservation: { omega: 4, distance: 0.7, mass: 2 },
};

const ranges: Record<string, [number, number, number]> = {
  radius: [0.1, 2, 0.05], omega: [-20, 20, 0.25], inertia: [0.1, 10, 0.1],
  mass: [0, 20, 0.25], length: [0.5, 5, 0.1], axis: [0, 1, 1], mode: [0, 1, 1],
  alpha: [-10, 10, 0.1], duration: [1, 12, 0.5],
  torque: [0, 5000, 1], angle: [0, 720, 10], time: [0.1, 20, 0.1],
  initial: [-20, 20, 0.25], final: [-20, 20, 0.25], distance: [0.2, 0.7, 0.05],
};

function getRange(type: Simulation["type"], key: string) {
  const overrides: Record<string, Partial<Record<string, [number, number, number]>>> = {
    kinematics: { omega: [-20, 20, 0.1] },
    energy: { inertia: [0.1, 5, 0.1], omega: [0, 20, 0.25] },
    gyration: { mass: [0.5, 20, 0.5], inertia: [0.01, 10, 0.01] },
    rod: { mass: [0.1, 10, 0.1] },
    torque: { torque: [0, 50, 0.01], inertia: [0.01, 10, 0.01], radius: [0.1, 3, 0.1], time: [0.1, 10, 0.1] },
    power: { torque: [0, 5000, 1], angle: [0, 720, 10], time: [0.01, 20, 0.01] },
    momentum: { inertia: [0.1, 10, 0.1], omega: [-20, 20, 0.25] },
    "torque-change": { inertia: [0.1, 10, 0.1], initial: [-20, 20, 0.25], final: [-20, 20, 0.25], time: [0.1, 20, 0.1] },
    conservation: { omega: [1, 8, 0.25], mass: [0, 5, 0.25] },
  };
  const [min, max, step] = overrides[type]?.[key] ?? ranges[key];
  return { min, max, step };
}

function normalizeSliderValue(value: number, range: { min: number; max: number; step: number }) {
  const clamped = Math.max(range.min, Math.min(range.max, value));
  const snapped = range.min + Math.round((clamped - range.min) / range.step) * range.step;
  const decimals = (String(range.step).split(".")[1] ?? "").length;
  return Number(snapped.toFixed(decimals));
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
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={displayedValue} />
      <div className="range-limits" aria-hidden="true"><span>{id.endsWith("-axis") ? "Centre" : min}</span><span>{id.endsWith("-axis") ? "End" : `${max} ${unit}`}</span></div>
    </div>
  );
}

function polarPoint(cx: number, cy: number, r: number, a: number) {
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function Stage({ sim, values, time }: { sim: Simulation; values: Values; time: number }) {
  const cx = 250, cy = 220;
  const angle = (rate: number, phase = 0) => (-time * rate + phase) % (Math.PI * 2);
  const label = (x: number, y: number, text: string, color = "#dcecff") =>
    <text x={x} y={y} textAnchor="middle" fill={color} className="stage-label">{text}</text>;
  const arrow = (x1: number, y1: number, x2: number, y2: number, color: string, id: string, width = 4) =>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} markerEnd={`url(#${id})`} />;

  const content = (() => {
    if (sim.type === "kinematics") {
      const radius = values.radius * 64;
      const innerRadius = radius / 2;
      const alphaMode = values.mode === 1;
      // Constant-ω: φ = ωt.  Constant-α mode: φ = ω₀t + ½αt², ω(t) = ω₀ + αt.
      const motionAt = (t: number) => {
        if (alphaMode) {
          const w0 = values.omega;
          const al = values.alpha;
          return { phi: w0 * t + 0.5 * al * t * t, omega: w0 + al * t };
        }
        return { phi: values.omega * t, omega: values.omega };
      };
      const currentMotion = motionAt(time);
      const phi = currentMotion.phi;
      const theta = -phi;
      const omegaNow = currentMotion.omega;
      const x = cx + radius * Math.cos(theta), y = cy + radius * Math.sin(theta);
      const xi = cx + innerRadius * Math.cos(theta), yi = cy + innerRadius * Math.sin(theta);
      const tangent = Math.min(74, 22 + values.radius * Math.abs(omegaNow) * 4);
      const direction = Math.sign(omegaNow) || 1;
      const vNow = linearVelocity(values.radius, omegaNow);
      const thetaRev = phi / (2 * Math.PI);

      // Minor sector between the fixed reference ray and the current radius.
      let arcAngle = theta % (2 * Math.PI);
      if (arcAngle > Math.PI) arcAngle -= 2 * Math.PI;
      if (arcAngle < -Math.PI) arcAngle += 2 * Math.PI;
      const arcR = 46;
      const arcP0 = polarPoint(cx, cy, arcR, 0);
      const arcP1 = polarPoint(cx, cy, arcR, arcAngle);
      const sweep = arcAngle >= 0 ? 1 : 0;
      const sectorPath = `M ${cx} ${cy} L ${arcP0.x.toFixed(1)} ${arcP0.y.toFixed(1)} A ${arcR} ${arcR} 0 0 ${sweep} ${arcP1.x.toFixed(1)} ${arcP1.y.toFixed(1)} Z`;
      const arcPathOnly = `M ${arcP0.x.toFixed(1)} ${arcP0.y.toFixed(1)} A ${arcR} ${arcR} 0 0 ${sweep} ${arcP1.x.toFixed(1)} ${arcP1.y.toFixed(1)}`;

      const trail = Array.from({ length: 12 }, (_, k) => {
        const tk = Math.max(0, time - (k + 1) * 0.055);
        const past = motionAt(tk);
        const p = polarPoint(cx, cy, radius, -past.phi);
        return { ...p, r: Math.max(2.4, 6 - k * 0.3), opacity: (1 - (k + 1) / 13) * 0.38 };
      });

      return <>
        {Math.abs(arcAngle) > 0.03 ? <path d={sectorPath} fill="#38bdf8" opacity={0.1} /> : null}
        {Math.abs(arcAngle) > 0.03 ? <path d={arcPathOnly} fill="none" stroke="#67e8f9" strokeWidth={2} opacity={0.85} /> : null}
        <circle cx={cx} cy={cy} r={radius} className="orbit-line" />
        <circle cx={cx} cy={cy} r={innerRadius} fill="none" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 5" opacity={0.75} />
        {trail.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#38bdf8" opacity={p.opacity} />)}
        <line x1={cx} y1={cy} x2={x} y2={y} className="radius-line" />
        <circle cx={xi} cy={yi} r={5.5} fill="#c084fc" stroke="#ecd9ff" strokeWidth={2} />
        <circle cx={x} cy={y} r={Math.max(5, Math.min(18, radius * 0.2))} className="moving-mass" />
        {Math.abs(omegaNow) > 0.02 && arrow(xi, yi, xi + Math.sin(theta) * tangent * 0.5 * direction, yi - Math.cos(theta) * tangent * 0.5 * direction, "#64dfb4", "arrow-velocity", 3)}
        {Math.abs(omegaNow) > 0.02 && arrow(x, y, x + Math.sin(theta) * tangent * direction, y - Math.cos(theta) * tangent * direction, "#64dfb4", "arrow-velocity")}
        {Math.abs(omegaNow) > 0.02 && arrow(x, y, x + (cx - x) * 0.38, y + (cy - y) * 0.38, "#f18b82", "arrow-acceleration")}
        {label(250, 42, `v = ${vNow.toFixed(2)} m/s`, "#64dfb4")}
        {label(250, 64, `v(r/2) = ${(vNow / 2).toFixed(2)} m/s`, "#fbbf24")}
        {label(250, 86, `θ = ${phi.toFixed(1)} rad · ${thetaRev.toFixed(2)} rev`, "#9fd9ef")}
        {label(250, 388, "Green: tangential velocity  ·  Coral: inward acceleration")}
        {label(250, 410, `r = ${values.radius.toFixed(2)} m outer · ${(values.radius / 2).toFixed(2)} m inner — same ω`)}
      </>;
    }
    if (sim.type === "energy") {
      const theta = angle(values.omega);
      const total = rotationalKineticEnergy(values.inertia, values.omega);
      // Strictly linear scale across the full control range (I ≤ 5 kg·m²,
      // ω ≤ 20 rad/s → KE_max = ½·5·20² = 1000 J). Fill width is proportional.
      const ENERGY_SCALE_MAX = 1000;
      const energyTickX = [105, 177.5, 250, 322.5, 395];
      const energyTickV = [0, 250, 500, 750, 1000];
      return <>
        <circle cx={cx} cy={cy} r="132" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="100" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1={cx - 98} y1={cy} x2={cx + 98} y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={cx + 84} cy={cy} r="15" className="moving-mass" /><circle cx={cx} cy={cy} r="16" className="flywheel-hub" />
        </g>
        {label(250, 70, `Rotating flywheel · ω = ${values.omega.toFixed(2)} rad/s`)}
        <rect x="105" y="342" width="290" height="12" rx="6" className="energy-track" />
        <rect x="105" y="342" width={Math.min(290, (290 * total) / ENERGY_SCALE_MAX)} height="12" rx="6" className="energy-total" />
        {energyTickV.map((tv, i) => (
          <text key={tv} x={energyTickX[i]} y="368" textAnchor="middle" fontSize="10" fill="#7d93a6">{tv}</text>
        ))}
        {label(250, 392, `Rotational kinetic energy = ${total.toFixed(2)} J`)}
        {label(250, 416, "Linear scale 0–1000 J across all slider ranges · KE ∝ ω²", "#9fb3c3")}
      </>;
    }
    if (sim.type === "gyration") {
      const k = radiusOfGyration(values.inertia, values.mass), radius = k * 28, phase = angle(1.6);
      return <>
        <circle cx={cx} cy={cy} r="11" className="axis-point" /><circle cx={cx} cy={cy} r={radius} className="gyration-ring" />
        {[0, 1, 2, 3].map((i) => {
          const a = phase + i * Math.PI / 2;
          return <circle key={i} cx={cx + radius * Math.cos(a)} cy={cy + radius * Math.sin(a)} r={Math.max(3, Math.min(13, radius * 0.18))} className="gyration-mass" />;
        })}
        <line x1={cx} y1={cy} x2={cx + radius} y2={cy} className="radius-line" />
        {label(250, 70, `Radius of gyration K = ${fmt(k, 3)} m`, "#67e8f9")}
        {label(250, 380, "K is the equivalent distance of the mass from the axis")}
        {label(250, 405, `I = MK² = ${values.inertia.toFixed(2)} kg·m²`, "#9fb3c3")}
      </>;
    }
    if (sim.type === "rod") {
      const end = values.axis > 0.5, pivot = end ? 72 : cx;
      const theta = angle(0.65) * 180 / Math.PI;
      const rodLength = Math.max(72, Math.min(372, values.length * 120));
      const rodStart = end ? pivot : pivot - rodLength / 2;
      const inertia = rodMomentOfInertia(values.mass, values.length, end ? "end" : "centre");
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
        {label(250, 72, end ? "Pivot at one end" : "Pivot through the centre")}
        {label(250, 390, `I = ${end ? "ML²/3" : "ML²/12"} = ${fmt(inertia, 3)} kg·m²`, "#67e8f9")}
        {label(250, 414, "Uniform rod · length shown to scale · pivot marked in cyan", "#9fb3c3")}
      </>;
    }
    if (sim.type === "conservation") {
      const state = skaterState(values.mass, values.distance, values.omega);
      const thetaDeg = (angle(state.angularVelocity) * 180) / Math.PI;
      // Map d ∈ [0.20, 0.70] m onto an on-stage arm radius inside the platform.
      const arm = 48 + (values.distance / SKATER_REFERENCE_RADIUS) * 102;
      return <>
        <circle cx="250" cy="228" r="158" fill="#0c1d31" stroke="#24516f" strokeWidth="2" strokeDasharray="7 9" />
        <circle cx="250" cy="228" r="118" fill="none" stroke="#16324c" strokeWidth="2" />
        <path d="M 250 78 A 150 150 0 0 0 120 153" fill="none" stroke="#67e8f9" strokeWidth="3" markerEnd="url(#arrow-velocity)" opacity="0.85" />
        <g transform={`rotate(${thetaDeg.toFixed(2)} 250 228)`}>
          <line x1="238" y1="252" x2="226" y2="302" className="skater-leg" />
          <line x1="262" y1="252" x2="274" y2="302" className="skater-leg" />
          <ellipse cx="250" cy="228" rx="47" ry="41" className="skater-body" />
          <circle cx="250" cy="228" r="21" className="skater-head" />
          <line x1="212" y1="228" x2={250 - arm} y2="228" className="skater-arm" />
          <line x1="288" y1="228" x2={250 + arm} y2="228" className="skater-arm" />
          <circle cx={250 - arm} cy="228" r="18" className="hand-weight" />
          <circle cx={250 + arm} cy="228" r="18" className="hand-weight" />
        </g>
        {label(250, 40, `⊙ L = ${state.angularMomentum.toFixed(2)} kg·m²/s`, "#67e8f9")}
        {label(250, 406, `I = ${state.inertia.toFixed(2)} kg·m²   ·   ω = ${state.angularVelocity.toFixed(2)} rad/s`)}
        {label(250, 430, "Top view: pulling weights toward the axis lowers I and raises ω", "#9fb3c3")}
      </>;
    }
    if (sim.type === "torque-change") {
      const elapsed = Math.min(time, values.time);
      const alpha = angularAccelerationFromChange(values.initial, values.final, values.time);
      const currentOmega = angularVelocityAtTime(values.initial, alpha, elapsed);
      const theta = -angularDisplacementAtTime(values.initial, alpha, elapsed) % (Math.PI * 2);
      const torque = torqueFromAngularVelocityChange(values.inertia, values.initial, values.final, values.time);
      const progress = elapsed / values.time;
      return <>
        <circle cx="250" cy="220" r="115" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx="250" cy="220" r="94" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="165" y1="220" x2="335" y2="220" className="spoke" transform={`rotate(${deg} 250 220)`} />)}
          <circle cx="250" cy="220" r="16" className="flywheel-hub" />
        </g>
        {label(250, 66, `ω(t) = ${currentOmega.toFixed(2)} rad/s  ·  α = ${alpha.toFixed(2)} rad/s²`)}
        {label(250, 382, `${torque > 0 ? "⊙" : torque < 0 ? "⊗" : "—"} τ = ${torque.toFixed(2)} N·m`, "#f18b82")}
        <rect x="105" y="400" width="290" height="7" rx="3.5" className="energy-track" />
        <rect x="105" y="400" width={290 * progress} height="7" rx="3.5" className="energy-total" />
        {label(250, 430, `ω₁ = ${values.initial.toFixed(1)} → ω₂ = ${values.final.toFixed(1)} rad/s  ·  Δt = ${values.time.toFixed(1)} s`, "#9fb3c3")}
      </>;
    }
    const rate = sim.type === "momentum" ? values.omega : sim.type === "power" ? values.angle * Math.PI / (180 * values.time) : 2.4;
    const theta = angle(rate), radius = sim.type === "torque" ? 126 : 124;
    const x = cx + radius * Math.cos(theta), y = cy + radius * Math.sin(theta);
    if (sim.type === "power") {
      const targetAngle = values.angle * Math.PI / 180;
      const progress = Math.min(time / values.time, 1);
      const theta = -targetAngle * progress;
      const currentAngle = values.angle * progress;
      const currentWork = rotationalWork(values.torque, currentAngle * Math.PI / 180);
      const power = averageRotationalPower(rotationalWork(values.torque, targetAngle), values.time);
      return <>
        <circle cx={cx} cy={cy} r="126" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="102" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="148" y1={cy} x2="352" y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={cx} cy={cy} r="17" className="flywheel-hub" />
        </g>
        {label(250, 68, `θ = ${currentAngle.toFixed(0)}° / ${values.angle.toFixed(0)}°  ·  ${values.time.toFixed(1)} s`, "#67e8f9")}
        <rect x="105" y="345" width="290" height="12" rx="6" className="energy-track" />
        <rect x="105" y="345" width={290 * progress} height="12" rx="6" className="energy-total" />
        {label(250, 390, `Work by applied torque = ${currentWork.toFixed(2)} J`)}
        {label(250, 414, `${values.torque > 0 ? "⊙" : "—"} τ = ${values.torque.toFixed(0)} N·m  ·  average power = ${power.toFixed(2)} W`, "#f18b82")}
      </>;
    }
    if (sim.type === "torque") {
      const alpha = angularAcceleration(values.torque, values.inertia);
      const elapsed = Math.min(time, values.time);
      const theta = (-0.5 * alpha * elapsed ** 2) % (Math.PI * 2);
      const radius = values.radius * 45;
      const x = cx + radius * Math.cos(theta), y = cy + radius * Math.sin(theta);
      const force = values.torque / values.radius;
      const forceLength = Math.min(66, Math.max(24, 16 + force * 0.12));
      const progress = elapsed / values.time;
      return <>
        <circle cx={cx} cy={cy} r="145" className="orbit-line" />
        <g className="spinning-disc" style={{ transform: `rotate(${theta * 180 / Math.PI}deg)` }}>
          <circle cx={cx} cy={cy} r="140" className="flywheel" />
          {[0, 45, 90, 135].map((deg) => <line key={deg} x1="115" y1={cy} x2="385" y2={cy} className="spoke" transform={`rotate(${deg} ${cx} ${cy})`} />)}
          <circle cx={cx} cy={cy} r="17" className="flywheel-hub" />
        </g>
        <line x1={cx} y1={cy} x2={x} y2={y} className="radius-line" />
        <circle cx={x} cy={y} r="9" className="moving-mass" />
        {values.torque !== 0 && arrow(x, y, x + Math.sin(theta) * forceLength * Math.sign(values.torque), y - Math.cos(theta) * forceLength * Math.sign(values.torque), "#f18b82", "arrow-torque", 5)}
        {label(250, 52, `α = ${alpha.toFixed(2)} rad/s²  ·  ω(t) = ${(alpha * elapsed).toFixed(2)} rad/s`, "#f18b82")}
        {label(250, 74, `${values.torque > 0 ? "⊙" : "⊗"} τ = ${values.torque.toFixed(2)} N·m`, "#f18b82")}
        <rect x="105" y="365" width="290" height="7" rx="3.5" className="energy-track" />
        <rect x="105" y="365" width={290 * progress} height="7" rx="3.5" className="energy-total" />
        {label(250, 390, `Fₜ = τ/r = ${force.toFixed(2)} N  ·  r = ${values.radius.toFixed(2)} m`)}
        {label(250, 414, `Starts from rest · t = ${elapsed.toFixed(1)} / ${values.time.toFixed(1)} s`, "#9fb3c3")}
      </>;
    }
    const direction = Math.sign(values.omega);
    const momentumGlyph = direction > 0 ? "⊙" : direction < 0 ? "⊗" : "—";
    return <>
      <circle cx={cx} cy={cy} r={radius} className="orbit-line" /><circle cx={cx} cy={cy} r="17" className="axis-point" />
      <line x1={cx} y1={cy} x2={x} y2={y} className="radius-line" /><circle cx={x} cy={y} r="18" className="moving-mass" />
      {label(250, 70, `${momentumGlyph} L = ${angularMomentum(values.inertia, values.omega).toFixed(2)} kg·m²/s`, "#64dfb4")}
      {label(250, 390, direction > 0 ? "Positive angular momentum: out of the page" : direction < 0 ? "Negative angular momentum: into the page" : "Zero angular velocity: zero angular momentum")}
      {label(250, 414, "⊙ out of page  ·  ⊗ into page (right-hand rule)", "#9fb3c3")}
    </>;
  })();

  return (
    <svg
      className="lab-stage"
      viewBox="0 0 500 470"
      role="img"
      aria-label={`${sim.title} experiment stage. ${sim.summary} The model labels objects, axes, direction markers, and measured quantities.`}
    >
      <defs>
        <radialGradient id="stage-background"><stop offset="0" stopColor="#173657" /><stop offset="1" stopColor="#091525" /></radialGradient>
        <marker id="arrow-velocity" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L8,4.5 L0,9 Z" fill="#64dfb4" /></marker>
        <marker id="arrow-acceleration" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L8,4.5 L0,9 Z" fill="#f18b82" /></marker>
        <marker id="arrow-torque" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L8,4.5 L0,9 Z" fill="#f18b82" /></marker>
      </defs>
      <rect width="500" height="440" fill="url(#stage-background)" /><path d="M0 360 H500" className="stage-ground" />
      {content}
    </svg>
  );
}

export default function SimulationLab({ sim, teacherTip }: { sim: Simulation; teacherTip?: string }) {
  const { mode, forceHideAnswers, guidedRequested } = useMode();
  const teacherTools = mode === "teacher" && !forceHideAnswers;
  const { ids: practicedIds, toggle: togglePracticed } = usePracticed();
  const isPracticed = practicedIds.includes(sim.id);

  const [teacherReveal, setTeacherReveal] = useState<Record<number, boolean>>({});
  const [homeworkOpen, setHomeworkOpen] = useState(false);
  const [hwHide, setHwHide] = useState(true);
  const [hwGuided, setHwGuided] = useState(false);
  const [hwCopied, setHwCopied] = useState(false);
  const [guidedHighlight, setGuidedHighlight] = useState(false);

  const [values, setValues] = useState<Values>(defaults[sim.type]);
  const [running, setRunning] = useState(true);
  const [guidance, setGuidance] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [presenting, setPresenting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [trialNonce, setTrialNonce] = useState(0);
  const [advanceNonce, setAdvanceNonce] = useState(0);
  const shellRef = useRef<HTMLElement>(null);
  const alphaTrial = sim.type === "kinematics" && values.mode === 1;
  const timedTrial = sim.type === "torque" || sim.type === "power" || sim.type === "torque-change" || alphaTrial;
  const trialDuration = timedTrial ? (alphaTrial ? values.duration : values.time) : null;
  const isComplete = completed;

  const handleTrialComplete = () => {
    setCompleted(true);
    setRunning(false);
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // The per-frame animation clock lives inside <StageClock> so that 30 fps
  // stage updates do not re-render the controls, readouts, and guided panel.

  useEffect(() => {
    const next = { ...defaults[sim.type] }, query = new URLSearchParams(window.location.search);
    Object.keys(next).forEach((key) => {
      const range = getRange(sim.type, key), raw = query.get(key), value = raw === null ? NaN : Number(raw);
      if (Number.isFinite(value)) next[key] = normalizeSliderValue(value, range);
    });
    setValues(next);
    setCompleted(false);
    setTrialNonce((n) => n + 1);
  }, [sim.type]);

  // Local-only "last opened" for the portal Continue card.
  useEffect(() => {
    saveLastVisited({ code: sim.id, title: sim.title });
  }, [sim.id, sim.title]);

  // Shared-homework query flags (spec 07): ?guided=1 highlights Guided Mode.
  useEffect(() => {
    if (!guidedRequested) return;
    setGuidedHighlight(true);
    const el = document.querySelector(".guided-card");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = window.setTimeout(() => setGuidedHighlight(false), 4500);
    return () => window.clearTimeout(t);
  }, [guidedRequested]);

  // ?project=1 opens the distraction-free presentation view on load.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("project") === "1") {
      setPresenting(true);
      shellRef.current?.requestFullscreen?.().catch(() => undefined);
    }
    if (params.get("homework") === "1") setHomeworkOpen(true);
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    if (timedTrial) {
      setCompleted(false);
      setTrialNonce((n) => n + 1);
      setRunning(true);
    }
  };

  const setMode = (mode: number) => {
    const next = { ...values, mode };
    setValues(next);
    updateUrl(next);
    setCompleted(false);
    setTrialNonce((n) => n + 1);
    setRunning(true);
  };

  const applyPreset = (presetValues: Values) => {
    const next = { ...defaults[sim.type], ...presetValues };
    setValues(next);
    updateUrl(next);
    setGuidance(0);
    setAnswers({});
    setCompleted(false);
    setTrialNonce((n) => n + 1);
    setRunning(true);
  };
  const readouts = useMemo(() => calculateReadouts(sim.type, values), [sim.type, values]);
  const graph = useMemo(() => getGraph(sim.type, values), [sim.type, values]);
  const guides = getGuidance(sim.type);
  const guidedComplete = guides.every((step, index) => !step.check || answers[index] === step.check.answerIndex);
  const variables = getVariables(sim.type);
  const legend = getLegend(sim.type);
  const presets = PRESETS[sim.type];
  const workedExample = WORKED_EXAMPLES[sim.type];
  const reset = () => {
    const next = { ...defaults[sim.type] };
    setValues(next);
    updateUrl(next);
    setGuidance(0);
    setAnswers({});
    setCompleted(false);
    setTrialNonce((n) => n + 1);
    setRunning(true);
  };
  const togglePlayback = () => {
    if (isComplete) {
      setCompleted(false);
      setTrialNonce((n) => n + 1);
      setRunning(true);
      return;
    }
    setRunning((value) => !value);
  };
  const advanceStep = () => {
    if (isComplete) {
      setCompleted(false);
      setTrialNonce((n) => n + 1);
      return;
    }
    setAdvanceNonce((n) => n + 1);
  };
  // Share links always encode the COMPLETE current state (even values equal
  // to defaults) so the copied URL restores exactly what the student sees.
  const buildShareUrl = () => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) params.set(key, String(value));
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  const share = async () => {
    setShareError("");
    const url = buildShareUrl();
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setShareError("Clipboard access is unavailable. Copy the URL from your browser address bar.");
    }
  };

  // Teacher homework builder (spec 07 §3): current state + Student Mode +
  // optional answer-lock / guided flags. Capped at these 3 toggles.
  const buildHomeworkUrl = () => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) params.set(key, String(value));
    params.set("mode", "student");
    if (hwHide) params.set("hideAnswers", "1");
    if (hwGuided) params.set("guided", "1");
    return `${window.location.origin}/simulations/${sim.id}?${params.toString()}`;
  };
  const copyHomework = async () => {
    try {
      await navigator.clipboard.writeText(buildHomeworkUrl());
      setHwCopied(true);
      window.setTimeout(() => setHwCopied(false), 2200);
    } catch {
      setHwCopied(false);
    }
  };

  // Presentation Mode: native fullscreen when available, class-based fallback.
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setPresenting(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePresentation = async () => {
    if (presenting || document.fullscreenElement) {
      setPresenting(false);
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => undefined);
      }
      return;
    }
    setPresenting(true);
    try {
      await shellRef.current?.requestFullscreen();
    } catch {
      /* iOS Safari / embedded webviews: class-based presentation still works. */
    }
  };

  const currentCheck = guides[guidance].check;
  const currentAnswer = answers[guidance];
  const stepRevealed = !!teacherReveal[guidance];

  return (
    <section
      ref={shellRef}
      className={`lab-shell${presenting ? " presentation" : ""}`}
      aria-labelledby="lab-heading"
    >
      {teacherTools ? <LessonStrip simId={sim.id} /> : null}
      <header className="lab-title">
        <div className="lab-title-copy"><span className="simulation-id">CHAPTER 1 · {sim.id}</span><h1 id="lab-heading">{sim.title}</h1></div>
        <div className="lab-actions">
          {reducedMotion
            ? <button type="button" className="control-button primary-control" onClick={advanceStep}>{isComplete ? "Restart experiment" : "Advance ¼ s"}</button>
            : <button type="button" className="control-button primary-control" onClick={togglePlayback} aria-pressed={running} aria-label={isComplete ? "Replay experiment" : running ? "Pause simulation" : "Play simulation"}>
              {running && !isComplete ? (
                <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor" /><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor" /></svg>
              ) : (
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6 L10.4 6 L3 10.4 Z" fill="currentColor" /></svg>
              )}
              {isComplete ? "Replay" : running ? "Pause" : "Play"}
            </button>}
          <button type="button" className="control-button" onClick={reset}>{teacherTools ? "Reset demo" : "Reset"}</button>
          <button type="button" className="control-button" onClick={togglePresentation} aria-pressed={presenting}>
            {presenting ? "Exit presentation" : teacherTools ? "⛶ Project" : "Presentation"}
          </button>
          <button
            type="button"
            className={`control-button practiced-toggle${isPracticed ? " is-done" : ""}`}
            aria-pressed={isPracticed}
            onClick={() => togglePracticed(sim.id)}
            title="Save a Practiced checkmark on this device"
          >
            {isPracticed ? "✓ Practiced" : "Mark practiced"}
          </button>
          {teacherTools ? (
            <button type="button" className="control-button" aria-pressed={homeworkOpen} onClick={() => setHomeworkOpen((v) => !v)}>
              📋 Homework link
            </button>
          ) : null}
          <button type="button" className="control-button share-button" onClick={share} aria-live="polite">{copied ? "Link copied" : "Share state"}</button>
        </div>
      </header>
      {teacherTools && homeworkOpen ? (
        <div className="homework-panel" role="region" aria-label="Homework link builder">
          <div className="hw-head">
            <b>Homework Share Link</b>
            <button type="button" className="hw-close" aria-label="Close homework builder" onClick={() => setHomeworkOpen(false)}>✕</button>
          </div>
          <label className="hw-toggle">
            <input type="checkbox" checked={hwHide} onChange={(e) => setHwHide(e.target.checked)} />
            Lock answers until the student attempts them (<code>?hideAnswers=1</code>)
          </label>
          <label className="hw-toggle">
            <input type="checkbox" checked={hwGuided} onChange={(e) => setHwGuided(e.target.checked)} />
            Auto-open the Guided Experiment (<code>?guided=1</code>)
          </label>
          <p className="hw-note">The link forces Student Mode and restores this exact simulation state.</p>
          <code className="hw-url">{buildHomeworkUrl()}</code>
          <button type="button" className="control-button primary-control" onClick={copyHomework}>
            {hwCopied ? "✓ Copied homework link" : "Copy homework link"}
          </button>
        </div>
      ) : null}
      {shareError && <p className="motion-notice" role="status">{shareError}</p>}
      {reducedMotion && <p className="motion-notice" role="status">Reduced motion is enabled. Use “Advance ¼ s” to move the experiment step by step.</p>}

      <div className="lab-layout">
        <div className="experiment-column">
          <div className="stage-heading"><div><h2>Experiment</h2><p>Follow the labels and direction markers as you change each variable.</p></div><span className={`run-status ${running && !reducedMotion && !isComplete ? "is-running" : ""}`}><i />{isComplete ? "Complete" : running && !reducedMotion ? "Running" : reducedMotion ? "Step mode" : "Paused"}</span></div>
          <div className="stage-card"><StageClock sim={sim} values={values} running={running} reducedMotion={reducedMotion} duration={trialDuration} trialNonce={trialNonce} advanceNonce={advanceNonce} onComplete={handleTrialComplete} /></div>
          <div className="stage-legend" aria-label="Visual legend">{legend.map((item) => <span key={item.text}><i className={item.color} />{item.text}</span>)}</div>
          <div className="readout-heading"><h2>Live measurements</h2><p>Each value updates when you change a control.</p></div>
          <div className="readout-strip" aria-live="polite">{readouts.map((item) => <div className="readout-card" key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div>)}</div>
          {graph ? <LiveGraph graph={graph} /> : null}
          <section className={`guided-card${guidedHighlight ? " guided-highlight" : ""}`} aria-labelledby="guided-heading">
            {teacherTools ? (
              <div className="guided-teacher-bar">
                <button
                  type="button"
                  className={`reveal-btn${stepRevealed ? " is-on" : ""}`}
                  aria-pressed={stepRevealed}
                  onClick={() => setTeacherReveal((prev) => ({ ...prev, [guidance]: !prev[guidance] }))}
                >
                  {stepRevealed ? "🙈 Hide answer" : "👁 Reveal answer"}
                </button>
              </div>
            ) : null}
            <div className="guided-head"><div><span>Guided exploration</span><h2 id="guided-heading">{guides[guidance].title}</h2></div>
              <div className="guided-progress" aria-label={`Step ${guidance + 1} of ${guides.length}`}>
                {guides.map((g, i) => (
                  <span
                    key={g.title}
                    className={`guided-dot${i === guidance ? " current" : ""}${answers[i] !== undefined && g.check && answers[i] === g.check.answerIndex ? " done" : ""}`}
                  />
                ))}
                <b style={{ marginLeft: 8 }}>{guidance + 1}/{guides.length}</b>
              </div>
            </div>
            <p aria-live="polite">{guides[guidance].prompt}</p>
            {currentCheck ? (
              <div className="check-block">
                <p className="check-question">{currentCheck.question}</p>
                <div className="check-options" role="group" aria-label="Check your understanding">
                  {currentCheck.options.map((option, optionIndex) => {
                    const answered = currentAnswer !== undefined;
                    const isCorrect = optionIndex === currentCheck.answerIndex;
                    const isChosen = currentAnswer === optionIndex;
                    let stateClass = "check-option";
                    if ((answered || stepRevealed) && isCorrect) stateClass += " is-correct";
                    else if (answered && isChosen) stateClass += " is-incorrect";
                    return (
                      <button
                        key={option}
                        type="button"
                        className={stateClass}
                        aria-pressed={isChosen}
                        disabled={answered && currentAnswer === currentCheck.answerIndex}
                        onClick={() => setAnswers((prev) => ({ ...prev, [guidance]: optionIndex }))}
                      >
                        <span className="check-key">{String.fromCharCode(65 + optionIndex)}</span>
                        {option}
                      </button>
                    );
                  })}
                </div>
                {currentAnswer !== undefined ? (
                  currentAnswer === currentCheck.answerIndex ? (
                    <p className="check-feedback good" role="status">✓ Correct. {currentCheck.why}</p>
                  ) : (
                    <p className="check-feedback bad" role="status">Not quite. {currentCheck.why} Adjust the controls and try another option.</p>
                  )
                ) : stepRevealed ? (
                  <p className="check-feedback good" role="status">
                    ✓ Correct answer: {currentCheck.options[currentCheck.answerIndex]}. {currentCheck.why}
                  </p>
                ) : null}
              </div>
            ) : null}
            {guidedComplete ? <p className="guided-complete" role="status">✓ All checks answered correctly — present this experiment or keep exploring.</p> : null}
            <div className="guided-actions"><button type="button" disabled={guidance === 0} onClick={() => setGuidance((value) => value - 1)}>Previous prompt</button><button type="button" disabled={guidance === guides.length - 1} onClick={() => setGuidance((value) => value + 1)}>Next prompt</button></div>
          </section>
          {presenting ? (
            <div className="presentation-dock" aria-label="Presentation controls">
              <div className="dock-buttons">
                <button type="button" className="control-button primary-control" onClick={togglePlayback}>{running && !isComplete ? "Pause" : "Play"}</button>
                <button type="button" className="control-button" onClick={reset}>Reset</button>
              </div>
              {Object.keys(values).filter((key) => !["axis", "mode", "alpha", "duration"].includes(key)).slice(0, 2).map((key) => {
                const variable = variables[key];
                const range = getRange(sim.type, key);
                return (
                  <Slider
                    key={`dock-${key}`}
                    id={`dock-${sim.id.replaceAll(".", "-")}-${key}`}
                    label={variable.label}
                    value={values[key]}
                    unit={variable.unit}
                    min={range.min}
                    max={range.max}
                    step={range.step}
                    help=""
                    onChange={(value) => set(key, value)}
                  />
                );
              })}
            </div>
          ) : null}
        </div>

        <aside className="control-panel" aria-label="Simulation controls">
          <div className="panel-head"><div><h2>Change a variable</h2><p>Drag a slider or focus it and use arrow keys.</p></div></div>
          {presets ? (
            <div className="preset-row">
              <span className="preset-label">Textbook &amp; quick presets</span>
              {presets.map((preset) => (
                <button key={preset.name} type="button" className="preset-button" onClick={() => applyPreset(preset.values)}>
                  {preset.name}
                </button>
              ))}
            </div>
          ) : null}
          {Object.keys(values).map((key) => {
            if ((key === "alpha" || key === "duration") && values.mode !== 1) return null;
            const variable = variables[key], range = getRange(sim.type, key);
            if (key === "mode") {
              return (
                <div className="control-row" key={key}>
                  <span className="control-label"><span><b>Motion mode</b><small>{variable.help}</small></span></span>
                  <div className="segmented" role="group" aria-label="Motion mode" style={{ marginTop: 10 }}>
                    {[{ value: 0, label: "Constant ω" }, { value: 1, label: "Accelerated α" }].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={values.mode === option.value}
                        onClick={() => setMode(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
            if (key === "axis") {
              return (
                <div className="control-row" key={key}>
                  <span className="control-label"><span><b>{variable.label}</b><small>{variable.help}</small></span></span>
                  <div className="segmented" role="group" aria-label={variable.label} style={{ marginTop: 10 }}>
                    {[{ value: 0, label: "Centre" }, { value: 1, label: "End" }].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={values.axis === option.value}
                        onClick={() => set("axis", option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
            return <Slider key={key} id={`${sim.id.replaceAll(".", "-")}-${key}`} label={variable.label} value={values[key]} unit={variable.unit} min={range.min} max={range.max} step={range.step} help={variable.help} onChange={(value) => set(key, value)} />;
          })}
          <FormulaCard type={sim.type} values={values} formula={sim.formula} explanation={getFormulaExplanation(sim.type)} />
          {workedExample ? (
            <details className="worked-example">
              <summary>{workedExample.title}</summary>
              <div className="we-body">
                {workedExample.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {workedExample.calculations.map((calculation) => <div className="we-calc" key={calculation}>{calculation}</div>)}
              </div>
            </details>
          ) : null}
          <div className="prediction-panel"><span>Make a prediction</span><p>{getPrediction(sim.type)}</p></div>
          <p className="source-note">{getModelAssumption(sim.type)}</p>
          <p className="source-ref"><span>Textbook basis</span>{sim.sourceRef}</p>
          {teacherTools && teacherTip ? (
            <div className="teaching-note">
              <span>NEB / IOE Teaching Note</span>
              <p>💡 {teacherTip}</p>
            </div>
          ) : null}
        </aside>
      </div>
      <LessonPager simId={sim.id} />
    </section>
  );
}

function getVariables(type: Simulation["type"]): Record<string, { label: string; unit: string; help: string }> {
  const variables = {
    radius: { label: "Radius, r", unit: "m", help: "Distance from the rotation axis" },
    omega: { label: "Angular velocity, ω", unit: "rad/s", help: "How quickly the object rotates" },
    inertia: { label: "Moment of inertia, I", unit: "kg·m²", help: "Resistance to angular acceleration" },
    mass: { label: "Mass, M", unit: "kg", help: "Total mass of the rotating body" },
    length: { label: "Rod length, L", unit: "m", help: "Length of the uniform rod" },
    axis: { label: "Rotation axis", unit: "", help: "Centre or end of the rod" },
    mode: { label: "Motion mode", unit: "", help: "Constant angular velocity or constant angular acceleration" },
    alpha: { label: "Angular acceleration α", unit: "rad/s²", help: "Constant rate of change of angular velocity" },
    duration: { label: "Trial duration t", unit: "s", help: "Time over which α accelerates the disc" },
    torque: { label: "Torque, τ", unit: "N·m", help: "Turning effect applied to the wheel" },
    angle: { label: "Angular displacement, θ", unit: "°", help: "Angle turned by the wheel" },
    time: { label: "Elapsed time, t", unit: "s", help: "Time taken for the rotation" },
    initial: { label: "Initial angular velocity, ω₁", unit: "rad/s", help: "Angular velocity before torque acts" },
    final: { label: "Final angular velocity, ω₂", unit: "rad/s", help: "Angular velocity after torque acts" },
    distance: { label: "Weight distance, d", unit: "m", help: "Distance of each weight from the axis" },
  };
  if (type === "conservation") {
    variables.mass = { label: "Mass of each weight, m", unit: "kg", help: "Each of the two equal point masses" };
    variables.distance = { label: "Weight distance, d", unit: "m", help: "Distance of each weight from the rotation axis" };
    variables.omega = { label: "Reference angular velocity, ω₁", unit: "rad/s", help: "Initial spin when the weights are at d₁ = 0.70 m" };
  } else if (type === "rod") {
    variables.mass = { label: "Rod mass, M", unit: "kg", help: "Mass of the uniform rod" };
  } else if (type === "gyration") {
    variables.mass = { label: "Total mass, M", unit: "kg", help: "Total mass of the rotating body" };
  }
  if (type === "kinematics" || type === "momentum") {
    variables.omega = { label: "Angular velocity, ω", unit: "rad/s", help: "Signed; positive means counter-clockwise" };
  } else if (type === "torque-change") {
    variables.initial = { label: "Initial angular velocity, ω₁", unit: "rad/s", help: "Signed; positive means counter-clockwise" };
    variables.final = { label: "Final angular velocity, ω₂", unit: "rad/s", help: "Signed; positive means counter-clockwise" };
  }
  if (type === "torque") {
    variables.torque = { label: "Net torque, τ", unit: "N·m", help: "Constant turning effect; the wheel starts from rest" };
    variables.time = { label: "Torque duration, t", unit: "s", help: "Time the constant net torque acts" };
  } else if (type === "power") {
    variables.torque = { label: "Applied torque, τ", unit: "N·m", help: "Torque whose work and power are calculated" };
    variables.time = { label: "Rotation interval, t", unit: "s", help: "Time taken to reach the target angle" };
  } else if (type === "torque-change") {
    variables.time = { label: "Torque interval, Δt", unit: "s", help: "Duration of the constant-torque change" };
  }
  return variables;
}

function calculateReadouts(type: Simulation["type"], v: Values) {
  if (type === "kinematics") {
    const w = v.mode === 1 ? v.omega + v.alpha * v.duration : v.omega;
    return [
      { label: v.mode === 1 ? "Final linear velocity v(T)" : "Linear velocity, v", value: `${linearVelocity(v.radius, w).toFixed(2)} m/s`, detail: v.mode === 1 ? `At t = ${v.duration} s under constant α` : "Signed tangential velocity" },
      { label: v.mode === 1 ? "Final centripetal a(T)" : "Centripetal acceleration, a", value: `${centripetalAcceleration(v.radius, w).toFixed(2)} m/s²`, detail: "Magnitude; direction is toward the axis" },
    ];
  }
  if (type === "energy") return [
    { label: "Rotational kinetic energy, KE", value: `${rotationalKineticEnergy(v.inertia, v.omega).toFixed(2)} J`, detail: "Energy stored in the rotating wheel" },
    { label: "Angular momentum, L", value: `${angularMomentum(v.inertia, v.omega).toFixed(2)} kg·m²/s`, detail: "Rotational momentum about the axis" },
  ];
  if (type === "gyration") return [
    { label: "Radius of gyration, K", value: `${fmt(radiusOfGyration(v.inertia, v.mass), 3)} m`, detail: "Equivalent distance of the mass from the axis" },
    { label: "Moment of inertia, I", value: `${fmt(v.inertia, 2)} kg·m²`, detail: "Resistance to change in rotation" },
  ];
  if (type === "rod") {
    const i = rodMomentOfInertia(v.mass, v.length, v.axis > 0.5 ? "end" : "centre");
    return [
      { label: "Moment of inertia, I", value: `${fmt(i, 3)} kg·m²`, detail: v.axis > 0.5 ? "Axis through one end" : "Axis through the centre" },
      { label: "Radius of gyration, K", value: `${fmt(radiusOfGyration(i, v.mass), 3)} m`, detail: "Equivalent mass-distribution radius" },
    ];
  }
  if (type === "torque") {
    const alpha = angularAcceleration(v.torque, v.inertia);
    return [
      { label: "Angular acceleration, α", value: `${alpha.toFixed(2)} rad/s²`, detail: "Rate of change of angular velocity" },
      { label: "Tangential acceleration, aₜ", value: `${tangentialAcceleration(alpha, v.radius).toFixed(2)} m/s²`, detail: "Linear acceleration at the selected radius" },
      { label: "Tangential force, Fₜ", value: `${(v.torque / v.radius).toFixed(2)} N`, detail: "Equivalent force at the selected radius" },
    ];
  }
  if (type === "power") {
    const theta = v.angle * Math.PI / 180, work = rotationalWork(v.torque, theta);
    return [
      { label: "Target angular displacement, θ", value: `${theta.toFixed(2)} rad`, detail: `${v.angle.toFixed(0)} degrees turned` },
      { label: "Work, W = τθ", value: `${work.toFixed(2)} J`, detail: "Work done by the applied torque" },
      { label: "Average power, Pavg", value: `${averageRotationalPower(work, v.time).toFixed(2)} W`, detail: "Applied-torque work per unit time" },
    ];
  }
  if (type === "momentum") return [
    { label: "Angular momentum, L", value: `${angularMomentum(v.inertia, v.omega).toFixed(2)} kg·m²/s`, detail: "Direction follows the right-hand rule" },
    { label: "Rotational kinetic energy, KE", value: `${rotationalKineticEnergy(v.inertia, v.omega).toFixed(2)} J`, detail: "Energy stays non-negative for either direction" },
  ];
  if (type === "torque-change") {
    const delta = angularMomentum(v.inertia, v.final) - angularMomentum(v.inertia, v.initial);
    return [
      { label: "Change in angular momentum, ΔL", value: `${delta.toFixed(2)} kg·m²/s`, detail: "Final minus initial angular momentum" },
      { label: "Constant torque, τ", value: `${torqueFromAngularVelocityChange(v.inertia, v.initial, v.final, v.time).toFixed(2)} N·m`, detail: "Net angular momentum change per second" },
    ];
  }
  const state = skaterState(v.mass, v.distance, v.omega);
  return [
    { label: "Moment of inertia, I", value: `${state.inertia.toFixed(2)} kg·m²`, detail: "Body plus two equal point masses" },
    { label: "Angular velocity, ω", value: `${state.angularVelocity.toFixed(2)} rad/s`, detail: "Changes as the weights move" },
    { label: "Angular momentum, L", value: `${state.angularMomentum.toFixed(2)} kg·m²/s`, detail: "Constant when external torque is zero" },
  ];
}

function getLegend(type: Simulation["type"]) {
  const L = {
    amber: "legend-amber", cyan: "legend-cyan", green: "legend-green", coral: "legend-coral", violet: "legend-violet",
  };
  const legends: Record<Simulation["type"], { color: string; text: string }[]> = {
    kinematics: [
      { color: L.cyan, text: "Radius / axis" },
      { color: L.amber, text: "Outer moving mass (r)" },
      { color: L.violet, text: "Inner point (r/2)" },
      { color: L.green, text: "Tangential velocity" },
      { color: L.coral, text: "Centripetal acceleration" },
    ],
    energy: [
      { color: L.amber, text: "Flywheel mass" },
      { color: L.cyan, text: "Axis" },
      { color: L.green, text: "KE energy bar" },
    ],
    gyration: [
      { color: L.cyan, text: "Axis" },
      { color: L.amber, text: "Equivalent ring masses" },
    ],
    rod: [
      { color: L.amber, text: "Uniform rod" },
      { color: L.cyan, text: "Pivot" },
    ],
    torque: [
      { color: L.cyan, text: "Wheel / axis" },
      { color: L.amber, text: "Point mass" },
      { color: L.coral, text: "Tangential force" },
    ],
    power: [
      { color: L.cyan, text: "Flywheel" },
      { color: L.green, text: "Work progress" },
    ],
    momentum: [
      { color: L.cyan, text: "Orbit / axis" },
      { color: L.amber, text: "Moving mass" },
      { color: L.green, text: "Angular momentum (⊙ / ⊗)" },
    ],
    "torque-change": [
      { color: L.cyan, text: "Flywheel" },
      { color: L.green, text: "ω ramp / progress" },
    ],
    conservation: [
      { color: L.amber, text: "Body + hand weights" },
      { color: L.cyan, text: "Rotation axis" },
      { color: L.green, text: "Angular momentum" },
    ],
  };
  return legends[type];
}

function getFormulaExplanation(type: Simulation["type"]) {
  const text: Record<Simulation["type"], string> = {
    kinematics: "Signed tangential velocity is v = rω. Centripetal acceleration has magnitude rω² and points toward the axis.",
    energy: "Rotational kinetic energy depends on inertia and the square of angular speed.",
    gyration: "K = √(I/M): the radius at which the body's total mass could be concentrated to keep the same I.",
    rod: "For a uniform thin rod, I = ML²/12 about its centre and ML²/3 about one end; both axes are perpendicular to the rod.",
    torque: "For a rigid body with fixed I, net torque τ = Iα. At radius r, the equivalent tangential force is Fₜ = τ/r.",
    power: "For constant applied torque and angular speed, P = τω. Over the interval, average power is W/t.",
    momentum: "For fixed I, L = Iω. The vector is along the rotation axis by the right-hand rule.",
    "torque-change": "At fixed I and constant torque, τ = ΔL/Δt = I(ω₂ − ω₁)/Δt.",
    conservation: "When external torque is zero, Iω stays constant as the weights move and I changes.",
  };
  return text[type];
}

function getModelAssumption(type: Simulation["type"]) {
  const notes: Record<Simulation["type"], string> = {
    kinematics: "Ideal point mass · fixed radius · constant signed angular velocity · path scale 64 px/m · vector lengths are illustrative.",
    energy: "Ideal rigid flywheel · fixed moment of inertia · friction and energy losses omitted.",
    gyration: "Four markers show an equivalent ring, not the body's literal shape; K is scaled at 28 px/m.",
    rod: "Uniform thin rod · turns at an illustrative constant rate · axis perpendicular to rod through centre or end.",
    torque: "Constant net torque on a rigid wheel starting from rest · trial ends at t · radius scale 45 px/m · force-vector length is illustrative.",
    power: "Constant applied torque and prescribed constant angular speed; opposing load is not modeled.",
    momentum: "Fixed moment of inertia · positive angular velocity is counter-clockwise.",
    "torque-change": "Fixed moment of inertia · constant torque during the specified interval · trial ends at ω₂.",
    conservation: `Ideal skater: body I = ${SKATER_BODY_INERTIA.toFixed(2)} kg·m² plus two equal point masses; arms use 160 px/m; external torque is zero.`,
  };
  return `${notes[type]} All values use SI units unless a control states otherwise.`;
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
      { title: "Try angular acceleration", prompt: "Switch Motion mode to Accelerated α and run the timed trial. Compare ω(t) and θ(t) with constant-ω motion." },
    ],
    energy: [
      { title: "Change angular speed", prompt: "Double angular speed at fixed inertia. Compare energy before and after." },
      { title: "Change inertia", prompt: "Keep angular speed fixed and increase inertia. Observe rotational energy increase." },
      { title: "Explain the square", prompt: "Use the equation to explain why a small speed increase can produce a larger energy increase." },
    ],
    gyration: [
      { title: "Definition of K", prompt: "Read the definition: K = √(I/M), the root-mean-square distance of the mass from the axis." },
      { title: "Increase I at fixed M", prompt: "Keep total mass fixed and increase I. Watch K and the equivalent ring move outward." },
      { title: "Verify with numbers", prompt: "Set M = 3 kg and I = 1.69 kg·m². Check K ≈ 0.751 m and that MK² reproduces I." },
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
  return prompts[type].map((step, index) => ({
    ...step,
    check: GUIDED_CHECKS[type]?.[index],
  }));
}

/**
 * Owns the per-frame animation clock so the 30 fps stage updates re-render
 * only the SVG <Stage>, not the controls/readouts/guided panels.
 * Timed trials clamp at `duration` and notify the parent once.
 */
function StageClock({
  sim,
  values,
  running,
  reducedMotion,
  duration,
  trialNonce,
  advanceNonce,
  onComplete,
}: {
  sim: Simulation;
  values: Values;
  running: boolean;
  reducedMotion: boolean;
  duration: number | null;
  trialNonce: number;
  advanceNonce: number;
  onComplete: () => void;
}) {
  const [time, setTime] = useState(0);
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const advanceInitRef = useRef(advanceNonce);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Reset the clock for a new trial / reset / parameter change.
  useEffect(() => {
    elapsedRef.current = 0;
    completedRef.current = false;
    setTime(0);
  }, [trialNonce]);

  // Reduced-motion manual stepping (¼ s per activation).
  useEffect(() => {
    if (advanceNonce === advanceInitRef.current) return;
    advanceInitRef.current = advanceNonce;
    elapsedRef.current = Math.min(duration ?? Number.POSITIVE_INFINITY, elapsedRef.current + 0.25);
    setTime(elapsedRef.current);
    if (duration !== null && elapsedRef.current >= duration && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  }, [advanceNonce, duration]);

  useEffect(() => {
    if (!running || reducedMotion) return;
    let frame = 0;
    let previous = 0;
    let lastUiUpdate = 0;
    const tick = (now: number) => {
      if (document.visibilityState === "visible") {
        if (previous) {
          const wallDt = Math.min((now - previous) / 1000, 0.05);
          // Very short physical trials (e.g. 0.04 s per revolution) play back
          // over a watchable 3–8 s window while physical values stay exact.
          const playbackSeconds = duration === null ? 1 : Math.min(8, Math.max(3, duration));
          const physicalRate = duration === null ? 1 : duration / playbackSeconds;
          elapsedRef.current += wallDt * physicalRate;
        }
        if (duration !== null) elapsedRef.current = Math.min(elapsedRef.current, duration);
        if (now - lastUiUpdate >= 33) {
          setTime(elapsedRef.current);
          lastUiUpdate = now;
        }
        if (duration !== null && elapsedRef.current >= duration && !completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, reducedMotion, duration]);

  return <Stage sim={sim} values={values} time={time} />;
}
