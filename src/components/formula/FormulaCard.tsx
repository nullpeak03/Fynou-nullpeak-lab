"use client";

/**
 * Specialized visual Formula Companion cards — one per Chapter 1 simulation
 * type. Symbolic equations render with KaTeX; computed values use half-up
 * formatting (src/lib/format.ts). Raw numeric substitution stays available in
 * a collapsible <details>.
 */
import type { Simulation } from "@/lib/simulations";
import TeX from "@/components/TeX";
import { fmt } from "@/lib/format";
import { liveFormulaLines } from "@/lib/liveFormula";
import {
  SKATER_BODY_INERTIA,
  SKATER_REFERENCE_RADIUS,
  angularAcceleration,
  angularMomentum,
  averageRotationalPower,
  centripetalAcceleration,
  linearVelocity,
  radiusOfGyration,
  rotationalKineticEnergy,
  rotationalWork,
  rodMomentOfInertia,
  tangentialAcceleration,
  torqueFromAngularVelocityChange,
} from "@/lib/rotationalPhysics";

type V = Record<string, number>;

const f1 = (n: number) => fmt(n, 1);
const f2 = (n: number) => fmt(n, 2);
const f3 = (n: number) => fmt(n, 3);

/* ---------------------------------- primitives ---------------------------------- */

function Equation({ tex }: { tex: string }) {
  return (
    <div className="fc-equation">
      <TeX block>{tex}</TeX>
    </div>
  );
}

function StateCard({
  tag,
  title,
  current,
  children,
}: {
  tag: string;
  title: string;
  current?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`fc-state${current ? " is-current" : ""}`}>
      <div className="fc-state-tag">{tag}</div>
      <div className="fc-state-title">{title}</div>
      {children}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className="fc-kv">
      <span>{label}</span>
      <b className={strong ? "fc-strong" : ""}>{value}</b>
    </div>
  );
}

function Hero({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div className="fc-hero">
      <span className="fc-hero-label">{label}</span>
      <div>
        <span className="fc-hero-num">{value}</span> <span className="fc-hero-unit">{unit}</span>
      </div>
    </div>
  );
}

function Equality({ items, okText }: { items: { label: string; value: string }[]; okText?: string }) {
  return (
    <div className="fc-equality">
      {items.map((item) => (
        <div className="fc-eq-row" key={item.label}>
          <span className="fc-eq-label">{item.label}</span>
          <span className="fc-eq-value">{item.value}</span>
        </div>
      ))}
      {okText ? <div className="fc-eq-ok">✓ {okText}</div> : null}
    </div>
  );
}

function CompareBars({
  bars,
}: {
  bars: { label: string; value: number; display: string; tone?: "cyan" | "amber" | "green" | "coral" }[];
}) {
  const max = Math.max(...bars.map((b) => Math.abs(b.value)), 1e-9);
  return (
    <div className="fc-bars">
      {bars.map((bar) => (
        <div className="fc-bar" key={bar.label}>
          <div className="fc-bar-label">
            <span>{bar.label}</span>
            <b>{bar.display}</b>
          </div>
          <div className="fc-track">
            <div className={`fc-fill fc-${bar.tone ?? "cyan"}`} style={{ width: `${Math.max(5, (Math.abs(bar.value) / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Insight({ children, tone = "note" }: { children: React.ReactNode; tone?: "note" | "good" | "warn" }) {
  return <p className={`fc-insight fc-${tone}`}>{children}</p>;
}

function DataTable({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <table className="fc-table">
      <thead>
        <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => <td key={j} className={j === 0 ? "fc-cell-label" : ""}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Algebra({ type, values }: { type: Simulation["type"]; values: V }) {
  return (
    <details className="fc-algebra">
      <summary>Show full algebra</summary>
      <div className="live-formula" aria-live="off">
        {liveFormulaLines(type, values).map((line) => <code key={line}>{line}</code>)}
      </div>
    </details>
  );
}

/* ---------------------------------- per-type visuals ---------------------------------- */

function KinematicsCard({ v }: { v: V }) {
  const alphaMode = v.mode === 1;
  const wEff = alphaMode ? v.omega + v.alpha * v.duration : v.omega;
  const r = v.radius;
  const r2 = r / 2;
  const vOut = linearVelocity(r, wEff);
  const vIn = linearVelocity(r2, wEff);
  const aOut = centripetalAcceleration(r, wEff);
  const aIn = centripetalAcceleration(r2, wEff);
  return (
    <>
      <Equation tex={String.raw`v = r\omega,\qquad a_c = r\omega^2`} />
      {alphaMode ? (
        <div className="fc-chiprow">
          <span className="fc-chip">ω₀ = {f2(v.omega)} rad/s</span>
          <span className="fc-chip">α = {f2(v.alpha)} rad/s²</span>
          <span className="fc-chip">t = {f1(v.duration)} s</span>
          <span className="fc-chip">ω(t) = {f2(wEff)} rad/s</span>
        </div>
      ) : null}
      <DataTable
        head={["Quantity", `Outer · r=${f2(r)} m`, `Inner · r/2=${f2(r2)} m`]}
        rows={[
          ["Linear speed v", `${f2(vOut)} m/s`, `${f2(vIn)} m/s`],
          ["Centripetal a", `${f2(aOut)} m/s²`, `${f2(aIn)} m/s²`],
        ]}
      />
      <Insight tone="good">
        Same angular speed ω: halving the radius <b>halves both v and a<sub>c</sub></b> (because both v = rω and a<sub>c</sub> = rω² are linear in r at fixed ω).
        {alphaMode ? " Values shown are at the selected trial time." : ""}
      </Insight>
      <div className="fc-chiprow">
        <span className="fc-chip">f = {f2(wEff / (2 * Math.PI))} rev/s</span>
        <span className="fc-chip">T = {f2((2 * Math.PI) / wEff)} s</span>
      </div>
    </>
  );
}

function EnergyCard({ v }: { v: V }) {
  const ke = rotationalKineticEnergy(v.inertia, v.omega);
  return (
    <>
      <Equation tex={String.raw`KE_{\mathrm{rot}} = \tfrac{1}{2} I\omega^2`} />
      <Hero label="Rotational kinetic energy" value={f2(ke)} unit="J" />
      <CompareBars
        bars={[
          { label: "Current KE", value: ke, display: `${f2(ke)} J`, tone: "cyan" },
          { label: "If ω doubles (×4)", value: ke * 4, display: `${f2(ke * 4)} J`, tone: "amber" },
          { label: "If I doubles (×2)", value: ke * 2, display: `${f2(ke * 2)} J`, tone: "green" },
        ]}
      />
      <Insight>KE grows with the <b>square</b> of ω but only linearly with I — doubling speed quadruples energy.</Insight>
    </>
  );
}

function GyrationCard({ v }: { v: V }) {
  const k = radiusOfGyration(v.inertia, v.mass);
  const check = v.mass * k * k;
  return (
    <>
      <Equation tex={String.raw`I = MK^2 \;\Rightarrow\; K = \sqrt{I/M}`} />
      <div className="fc-states">
        <StateCard tag="Input" title="Body">
          <Row label="Mass M" value={`${f2(v.mass)} kg`} />
          <Row label="Inertia I" value={`${f2(v.inertia)} kg·m²`} />
        </StateCard>
        <StateCard tag="Result" title="Equivalent radius" current>
          <Row label="K" value={`${f3(k)} m`} strong />
          <Row label="MK² check" value={`${f2(check)} kg·m²`} />
        </StateCard>
      </div>
      <Insight tone="good">MK² reproduces the entered I. K is the single radius at which all mass could sit to give the same inertia.</Insight>
    </>
  );
}

function RodCard({ v }: { v: V }) {
  const end = v.axis > 0.5;
  const iC = rodMomentOfInertia(v.mass, v.length, "centre");
  const iE = rodMomentOfInertia(v.mass, v.length, "end");
  const active = end ? iE : iC;
  return (
    <>
      <Equation tex={String.raw`I_{\mathrm{centre}} = \tfrac{ML^2}{12}, \qquad I_{\mathrm{end}} = \tfrac{ML^2}{3}`} />
      <CompareBars
        bars={[
          { label: "Centre pivot", value: iC, display: `${f3(iC)} kg·m²`, tone: "cyan" },
          { label: "End pivot", value: iE, display: `${f3(iE)} kg·m²`, tone: "amber" },
        ]}
      />
      <Insight tone={end ? "warn" : "note"}>
        {end ? "End axis active: " : "Centre axis active: "}
        I = {f3(active)} kg·m². The end value is exactly <b>4×</b> the centre value because mass lies farther from the axis.
      </Insight>
      <div className="fc-chiprow">
        <span className="fc-chip">Parallel axis: I<sub>end</sub> = I<sub>cm</sub> + M(L/2)²</span>
        <span className="fc-chip">Perpendicular axis (lamina): I<sub>z</sub> = I<sub>x</sub> + I<sub>y</sub></span>
      </div>
    </>
  );
}

function TorqueCard({ v }: { v: V }) {
  const alpha = angularAcceleration(v.torque, v.inertia);
  const at = tangentialAcceleration(alpha, v.radius);
  const ft = v.torque / v.radius;
  const wT = alpha * v.time;
  const theta = 0.5 * alpha * v.time * v.time;
  return (
    <>
      <Equation tex={String.raw`\tau = I\alpha \;\Rightarrow\; \alpha = \tau/I`} />
      <div className="fc-chiprow">
        <span className="fc-chip">α = {f2(alpha)} rad/s²</span>
        <span className="fc-chip">aₜ = αr = {f2(at)} m/s²</span>
        <span className="fc-chip">Fₜ = τ/r = {f2(ft)} N</span>
      </div>
      <DataTable
        head={[`At t = ${f1(v.time)} s`, "Value"]}
        rows={[
          ["ω(t) = αt", `${f2(wT)} rad/s`],
          ["θ(t) = ½αt²", `${f2(theta)} rad`],
        ]}
      />
      <Insight>A constant net torque produces constant angular acceleration; speed grows linearly with time.</Insight>
    </>
  );
}

function PowerCard({ v }: { v: V }) {
  const theta = (v.angle * Math.PI) / 180;
  const work = rotationalWork(v.torque, theta);
  const power = averageRotationalPower(work, v.time);
  const workText = work >= 1000 ? `${f2(work / 1000)} kJ` : `${f2(work)} J`;
  const powerText = power >= 1000 ? `${f2(power / 1000)} kW` : `${f2(power)} W`;
  return (
    <>
      <Equation tex={String.raw`W = \tau\theta, \qquad P_{\mathrm{avg}} = W/t`} />
      <div className="fc-states">
        <StateCard tag="Angle" title="Displacement">
          <Row label="Degrees" value={`${f1(v.angle)}°`} />
          <Row label="Radians θ" value={`${f2(theta)} rad`} strong />
        </StateCard>
        <StateCard tag="Output" title="Work & power" current>
          <Row label="Work W" value={workText} />
          <Row label="Power P" value={powerText} strong />
        </StateCard>
      </div>
      <Insight>Radians are dimensionless, so τ (N·m) × θ (rad) gives work in joules.</Insight>
    </>
  );
}

function MomentumCard({ v }: { v: V }) {
  const l = angularMomentum(v.inertia, v.omega);
  const ke = rotationalKineticEnergy(v.inertia, v.omega);
  const direction = v.omega > 0 ? "⊙ out of page" : v.omega < 0 ? "⊗ into page" : "zero";
  return (
    <>
      <Equation tex={String.raw`L = I\omega`} />
      <Hero label={`Angular momentum · ${direction}`} value={f2(l)} unit="kg·m²/s" />
      <div className="fc-chiprow">
        <span className="fc-chip">I = {f2(v.inertia)} kg·m²</span>
        <span className="fc-chip">ω = {f2(v.omega)} rad/s</span>
        <span className="fc-chip">KE = {f2(ke)} J</span>
      </div>
      <Insight tone={v.omega < 0 ? "warn" : "note"}>
        L is a signed vector along the axis (right-hand rule); KE = ½Iω² stays non-negative when ω reverses.
      </Insight>
    </>
  );
}

function TorqueChangeCard({ v }: { v: V }) {
  const dW = v.final - v.initial;
  const dL = v.inertia * dW;
  const torque = torqueFromAngularVelocityChange(v.inertia, v.initial, v.final, v.time);
  return (
    <>
      <Equation tex={String.raw`\tau = \frac{\Delta L}{\Delta t} = \frac{I(\omega_2-\omega_1)}{\Delta t}`} />
      <div className="fc-states">
        <StateCard tag="Before" title="ω₁">
          <Row label="Initial" value={`${f2(v.initial)} rad/s`} />
        </StateCard>
        <StateCard tag="After" title="ω₂" current>
          <Row label="Final" value={`${f2(v.final)} rad/s`} />
          <Row label="Δω" value={`${f2(dW)} rad/s`} />
        </StateCard>
      </div>
      <Equality
        items={[
          { label: "ΔL = IΔω", value: `${f2(dL)} kg·m²/s` },
          { label: "τ = ΔL/Δt", value: `${f2(torque)} N·m` },
        ]}
      />
      <Insight tone={torque < 0 ? "warn" : "good"}>
        {torque < 0 ? "ω₂ < ω₁: the torque opposes the spin (braking), so its sign is negative." : "ω₂ > ω₁: the torque acts in the spin direction and speeds the body up."}
      </Insight>
    </>
  );
}

function ConservationCard({ v }: { v: V }) {
  const m = v.mass;
  const d1 = SKATER_REFERENCE_RADIUS;
  const d2 = v.distance;
  const w1 = v.omega;
  const i1 = SKATER_BODY_INERTIA + 2 * m * d1 * d1;
  const i2 = SKATER_BODY_INERTIA + 2 * m * d2 * d2;
  const l = i1 * w1;
  const w2 = l / i2;
  const iChange = ((i2 - i1) / i1) * 100;
  const wChange = ((w2 - w1) / w1) * 100;
  const atReference = Math.abs(d2 - d1) < 0.001;
  return (
    <>
      <Equation tex={String.raw`I_1\omega_1 = I_2\omega_2 = L`} />
      <div className="fc-states">
        <StateCard tag="State ① · reference" title="Arms / weights out">
          <Row label="d₁" value={`${f2(d1)} m`} />
          <Row label="I₁ = I₀+2md₁²" value={`${f2(i1)} kg·m²`} />
          <Row label="ω₁" value={`${f2(w1)} rad/s`} />
        </StateCard>
        <StateCard tag="State ② · current" title="Weights at slider d₂" current>
          <Row label="d₂" value={`${f2(d2)} m`} />
          <Row label="I₂ = I₀+2md₂²" value={`${f2(i2)} kg·m²`} />
          <Row label="ω₂ = L/I₂" value={`${f2(w2)} rad/s`} strong />
        </StateCard>
      </div>
      <Equality
        items={[
          { label: "I₁ω₁", value: `${f2(i1 * w1)} kg·m²/s` },
          { label: "I₂ω₂", value: `${f2(i2 * w2)} kg·m²/s` },
        ]}
        okText="L conserved"
      />
      <CompareBars
        bars={[
          { label: "Moment of inertia I", value: i2, display: `I₁ ${f2(i1)} → I₂ ${f2(i2)} (${iChange >= 0 ? "+" : ""}${f1(iChange)}%)`, tone: "amber" },
          { label: "Angular speed ω", value: w2, display: `ω₁ ${f2(w1)} → ω₂ ${f2(w2)} (${wChange >= 0 ? "+" : ""}${f1(wChange)}%)`, tone: "cyan" },
        ]}
      />
      {atReference ? (
        <Insight tone="note">Both states match at d = 0.70 m. Move the <b>Weight distance</b> slider inward to watch I fall and ω rise while L stays fixed.</Insight>
      ) : (
        <Insight tone="good">
          I changed by {f1(iChange)}% and ω by {f1(wChange)}% — opposite directions, same product. L stays {f2(l)} kg·m²/s because external torque is zero.
        </Insight>
      )}
    </>
  );
}

/* ---------------------------------- registry ---------------------------------- */

export default function FormulaCard({
  type,
  values,
  explanation,
}: {
  type: Simulation["type"];
  values: V;
  formula: string;
  explanation: string;
}) {
  return (
    <div className="formula-panel formula-panel--rich">
      <span className="fc-panel-label">Physics relationship</span>
      {type === "kinematics" ? <KinematicsCard v={values} /> : null}
      {type === "energy" ? <EnergyCard v={values} /> : null}
      {type === "gyration" ? <GyrationCard v={values} /> : null}
      {type === "rod" ? <RodCard v={values} /> : null}
      {type === "torque" ? <TorqueCard v={values} /> : null}
      {type === "power" ? <PowerCard v={values} /> : null}
      {type === "momentum" ? <MomentumCard v={values} /> : null}
      {type === "torque-change" ? <TorqueChangeCard v={values} /> : null}
      {type === "conservation" ? <ConservationCard v={values} /> : null}
      <Algebra type={type} values={values} />
      <p className="fc-explanation">{explanation}</p>
    </div>
  );
}
