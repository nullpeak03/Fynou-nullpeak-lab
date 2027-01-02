/**
 * Textbook-aligned control presets and worked-example content for Chapter 1.
 * Preset values are step-friendly approximations; the exact CDC worked numbers
 * are shown in `workedExamples` derivations.
 */
import type { Simulation } from "./simulations";

type Values = Record<string, number>;

export interface Preset {
  name: string;
  values: Values;
}

export const PRESETS: Partial<Record<Simulation["type"], Preset[]>> = {
  gyration: [
    { name: "Default: M=3 kg, I=1.69", values: { mass: 3, inertia: 1.69 } },
    { name: "Thin ring M=2 kg, R=0.6 m (I=0.72)", values: { mass: 2, inertia: 0.72 } },
    { name: "Solid disc M=4 kg, R=0.5 m (I=0.50)", values: { mass: 4, inertia: 0.5 } },
  ],
  momentum: [
    { name: "Default: I=3, ω=4", values: { inertia: 3, omega: 4 } },
    { name: "Double ω → 8 (L doubles, KE ×4)", values: { inertia: 3, omega: 8 } },
    { name: "Double I → 6 (L doubles, KE ×2)", values: { inertia: 6, omega: 4 } },
  ],
  energy: [
    { name: "Textbook Ex.19c: rod 5 kg · 1 m · 12 rad/s", values: { inertia: 0.4, omega: 12 } },
    { name: "High-speed flywheel", values: { inertia: 1.7, omega: 15 } },
  ],
  rod: [
    { name: "Textbook: 2 kg · 1.2 m, pivot at end", values: { mass: 2, length: 1.2, axis: 1 } },
    { name: "Same rod, pivot at centre", values: { mass: 2, length: 1.2, axis: 0 } },
  ],
  torque: [
    { name: "Textbook Ex.1.2 values", values: { torque: 11.76, inertia: 0.96, radius: 1.2, time: 2 } },
    { name: "Simple: τ=12, I=1", values: { torque: 12, inertia: 1, radius: 1.2, time: 2 } },
  ],
  power: [
    { name: "Aircraft engine: 200 kW · 1500 rpm", values: { torque: 1273, angle: 360, time: 0.04 } },
    { name: "One turn in 1 s", values: { torque: 1273, angle: 360, time: 1 } },
  ],
  "torque-change": [
    { name: "Textbook Ex.21: 4 → 8 rad/s in 2 s", values: { inertia: 3, initial: 4, final: 8, time: 2 } },
    { name: "Braking: 8 → 4 rad/s in 2 s", values: { inertia: 3, initial: 8, final: 4, time: 2 } },
  ],
  conservation: [
    { name: "Weights out (reference spin)", values: { omega: 4, distance: 0.7, mass: 2 } },
    { name: "Pull weights in", values: { omega: 4, distance: 0.25, mass: 2 } },
  ],
};

export interface WorkedExample {
  title: string;
  paragraphs?: string[];
  calculations: string[];
}

export const WORKED_EXAMPLES: Partial<Record<Simulation["type"], WorkedExample>> = {
  kinematics: {
    title: "Textbook analogical table (printed p.18)",
    paragraphs: [
      "Linear and angular quantities map directly: s↔θ, v↔ω, a↔α, m↔I, F↔τ, P↔τω. For a point fixed on a rotating body, v = rω and the centripetal acceleration is a = rω².",
    ],
    calculations: ["v = rω", "a_c = v²/r = rω²", "ω = ω₀ + αt,   θ = ω₀t + ½αt²"],
  },
  energy: {
    title: "Textbook Ex.19(c) (printed p.23)",
    paragraphs: ["A 5 kg rod of length 1 m rotates about its centre at 12 rad/s."],
    calculations: ["I = ML²/12 = 5×1²/12 = 0.4167 kg·m²", "KE = ½Iω² = ½ × 0.4167 × 12² = 30 J"],
  },
  gyration: {
    title: "Radius of gyration (printed pp.4–5)",
    paragraphs: ["K is the RMS distance of the body's particles from the axis, with I = MK²."],
    calculations: ["K = √(I/M)", "I = m₁r₁² + m₂r₂² + … = Σ mᵢrᵢ²"],
  },
  rod: {
    title: "Uniform rod (printed pp.6–7)",
    paragraphs: ["For a thin uniform rod, the end-axis value is four times the centre-axis value."],
    calculations: ["I_centre = ML²/12", "I_end = ML²/3 = I_centre + M(L/2)²"],
  },
  torque: {
    title: "Textbook Example 1.2 (printed p.10)",
    paragraphs: [
      "A 2 kg, 1.2 m rod is hinged at one end and released from horizontal. Its weight acts at L/2.",
    ],
    calculations: [
      "I = ML²/3 = 0.96 kg·m²",
      "τ = Mg(L/2) = 2 × 9.8 × 0.6 = 11.76 N·m",
      "α = τ/I = 12.25 rad/s²",
      "a_end = αL = 14.7 m/s²",
    ],
  },
  power: {
    title: "Aircraft engine example (printed p.13)",
    paragraphs: ["A 200 kW engine drives a propeller at 1500 rpm."],
    calculations: [
      "f = 1500/60 = 25 rev/s,   ω = 2πf = 50π rad/s",
      "τ = P/ω ≈ 1273 N·m",
      "W per revolution = τ × 2π = 8000 J",
    ],
  },
  momentum: {
    title: "Angular momentum (printed p.13)",
    paragraphs: ["For a rigid body rotating about a fixed axis, L = Iω; direction follows the right-hand rule."],
    calculations: ["L = Iω   (SI unit: kg·m²/s)", "τ = dL/dt"],
  },
  "torque-change": {
    title: "Angular impulse (printed p.15)",
    paragraphs: ["A constant torque changes angular momentum at a constant rate."],
    calculations: ["τ = ΔL/Δt = I(ω₂ − ω₁)/Δt"],
  },
  conservation: {
    title: "Textbook Ex.21 & Ex.24 (printed pp.23–24)",
    paragraphs: [
      "With zero external torque, I₁ω₁ = I₂ω₂. Ex.21: I 3→1.5 kg·m² at ω₁=4. Ex.24 also asks for the KE change.",
    ],
    calculations: [
      "Ex.21:  ω₂ = (3 × 4)/1.5 = 8 rad/s",
      "Ex.24:  ω₂ = (5 × 2)/2 = 5 rad/s",
      "ΔKE = ½(2)(5²) − ½(5)(2²) = 25 − 10 = 15 J",
    ],
  },
};
