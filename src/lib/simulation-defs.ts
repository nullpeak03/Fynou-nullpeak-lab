/**
 * Per-simulation definitions (Phase 1 prototypes + template contract).
 * See docs/04-simulation-template-spec.md. Each def is textbook-validated;
 * `sourceRef` records the CDC textbook basis for owner review.
 */

export type Params = Record<string, number>;

export interface ParamDef {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface GuidedCheck {
  question: string;
  options: string[];
  answerIndex: number;
}

export interface GuidedStep {
  prompt: string;
  hint?: string;
  check?: GuidedCheck;
}

export interface OutputValue {
  label: string;
  value: number;
  unit: string;
  digits: number;
}

export interface SimulationDef {
  renderer: "canvas2d" | "three";
  sourceRef: string;
  stageNote?: string;
  params: ParamDef[];
  outputs: (p: Params) => OutputValue[];
  latex: (p: Params, o: OutputValue[]) => string;
  guided: GuidedStep[];
  /** Extra data for custom stages (e.g. Three.js), keyed by stage prop name. */
  stageData?: (p: Params, o: OutputValue[]) => Record<string, number>;
}

const BODY_INERTIA = 1.2; // kg·m² — rotating chair + seated person (fixed part of I)

export const SIM_DEFS: Record<string, SimulationDef> = {
  // §1.1.1 Relation between linear and angular kinematics.
  // Textbook basis: analogical table (CDC printed p.18), a = αL worked
  // example (p.10), ω = 2πf and T = 2π/ω. Relations used: v = rω,
  // a_c = rω², f = ω/2π, T = 2π/ω.
  "1.1.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 analogical table (printed p.18) and a = αL example (p.10: 12.25 × 1.2 = 14.7 m/s²).",
    params: [
      { key: "radius_m", label: "Radius r", unit: "m", min: 0.1, max: 2, step: 0.05, default: 0.5 },
      { key: "omega_rad_s", label: "Angular velocity ω", unit: "rad/s", min: 1, max: 20, step: 0.1, default: 4 },
    ],
    outputs: (p) => {
      const v = p.radius_m * p.omega_rad_s;
      return [
        { label: "Linear velocity v = rω", value: v, unit: "m/s", digits: 2 },
        { label: "Centripetal acceleration a_c = rω²", value: p.radius_m * p.omega_rad_s ** 2, unit: "m/s²", digits: 2 },
        { label: "Frequency f = ω/2π", value: p.omega_rad_s / (2 * Math.PI), unit: "rev/s", digits: 2 },
        { label: "Period T = 2π/ω", value: (2 * Math.PI) / p.omega_rad_s, unit: "s", digits: 2 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} v &= r\\omega = ${p.radius_m.toFixed(2)} \\times ${p.omega_rad_s.toFixed(1)} = ${o[0].value.toFixed(2)}\\ \\text{m/s} \\\\ a_c &= r\\omega^2 = ${o[1].value.toFixed(2)}\\ \\text{m/s}^2 \\end{aligned}`,
    guided: [
      {
        prompt: "Keep r fixed and double ω (slider). Watch the green velocity arrow and both readouts.",
        hint: "v grows in direct proportion to ω; a_c grows with ω².",
        check: {
          question: "Doubling ω (r fixed) does what?",
          options: ["v and a_c both double", "v doubles, a_c quadruples", "Nothing changes"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Reset, then double r while keeping ω the same. Compare the outer point with the ghost inner point (same ω).",
        check: {
          question: "At the same ω, a point twice as far from the axis has…",
          options: ["Same linear velocity", "Half the linear velocity", "Twice the linear velocity"],
          answerIndex: 2,
        },
      },
      {
        prompt: "Now double r at fixed ω and watch a_c (red arrow toward the centre).",
        check: {
          question: "Doubling r (ω fixed) does what to a_c = rω²?",
          options: ["Quadruples a_c", "Halves a_c", "Doubles a_c"],
          answerIndex: 2,
        },
      },
    ],
  },

  // §1.7.3 Principle of Conservation of Angular Momentum.
  // Textbook basis: rotating-chair-with-weights illustration (CDC Fig. 1.14,
  // printed p.16), I₁ω₁ = I₂ω₂ with no external torque (pp.15–16), worked
  // check I: 3 → 1.5 kg·m² gives ω: 4 → 8 rad/s (Ex.21, printed p.23).
  // Model: I(d) = I_body + 2·m·d² (two hand weights at distance d).
  "1.7.3": {
    renderer: "three",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1: conservation of angular momentum (printed pp.15–16, Fig. 1.14 chair with weights); Ex.21 check I 3→1.5 gives ω 4→8 rad/s.",
    stageNote: "3D visual spin is slowed ×0.45 for observation — readouts show the true ω. Zero external torque assumed.",
    params: [
      { key: "omega_ref_rad_s", label: "ω with weights out (reference)", unit: "rad/s", min: 1, max: 8, step: 0.25, default: 3 },
      { key: "arm_distance_m", label: "Weight distance from axis d", unit: "m", min: 0.2, max: 0.7, step: 0.05, default: 0.7 },
      { key: "hand_mass_kg", label: "Mass of each hand weight", unit: "kg", min: 0, max: 5, step: 0.25, default: 2 },
    ],
    outputs: (p) => {
      const inertia = (d: number) => BODY_INERTIA + 2 * p.hand_mass_kg * d * d;
      const iNow = inertia(p.arm_distance_m);
      const angularMomentum = inertia(0.7) * p.omega_ref_rad_s;
      const omega = angularMomentum / iNow;
      return [
        { label: "Moment of inertia I(d)", value: iNow, unit: "kg·m²", digits: 2 },
        { label: "Angular velocity ω = L/I", value: omega, unit: "rad/s", digits: 2 },
        { label: "Angular momentum L = Iω", value: angularMomentum, unit: "kg·m²/s", digits: 2 },
        { label: "Frequency f = ω/2π", value: omega / (2 * Math.PI), unit: "rev/s", digits: 2 },
      ];
    },
    latex: (p, o) => {
      const inertia = (d: number) => BODY_INERTIA + 2 * p.hand_mass_kg * d * d;
      const iRef = inertia(0.7);
      return `\\begin{aligned} I &= I_0 + 2md^2 = ${o[0].value.toFixed(2)}\\ \\text{kg·m}^2 \\\\ L &= I_{out}\\,\\omega_{out} = ${iRef.toFixed(2)} \\times ${p.omega_ref_rad_s.toFixed(2)} = ${o[2].value.toFixed(2)}\\ \\text{kg·m}^2/\\text{s} \\\\ \\omega &= L/I = ${o[1].value.toFixed(2)}\\ \\text{rad/s} \\end{aligned}`;
    },
    guided: [
      {
        prompt: "Weights fully out (d = 0.70 m) sets the reference spin. Now pull the weights toward the body (reduce d) and watch the spin.",
        hint: "Mass closer to the axis → smaller I (CDC Fig. 1.14).",
        check: {
          question: "Pulling the weights in (I decreases) makes ω…",
          options: ["Decrease", "Increase", "Stay the same"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Keep pulling in/out and watch the L readout the whole time (no external torque).",
        check: {
          question: "With no external torque, angular momentum L…",
          options: ["Increases", "Decreases", "Remains constant (I₁ω₁ = I₂ω₂)"],
          answerIndex: 2,
        },
      },
      {
        prompt: "Push the weights back out to d = 0.70 m. Compare ω with the reference value.",
        hint: "Extending the weights increases I — the vice-versa case in the textbook.",
        check: {
          question: "Extending the weights (I increases) makes ω…",
          options: ["Increase", "Decrease back toward the reference", "Double"],
          answerIndex: 1,
        },
      },
      {
        prompt: "At a fixed d, increase the mass of each hand weight. Watch I and ω.",
        check: {
          question: "Heavier weights at the same d make I…",
          options: ["Smaller, so ω rises", "Unchanged", "Larger (2md² grows), so ω falls for the same L"],
          answerIndex: 2,
        },
      },
    ],
    stageData: (p, o) => ({
      omega: o[1].value,
      extension: (p.arm_distance_m - 0.2) / 0.5,
    }),
  },
};

/** Back-compatible alias (Phase 0 name). */
export const DEMO_DEFS = SIM_DEFS;
