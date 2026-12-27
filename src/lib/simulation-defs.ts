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

  // §1.2 Kinetic energy of a rotating rigid body.
  "1.2": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §1.5 Rotational Kinetic Energy (printed p.8): KE_rot = 1/2 Iω².",
    params: [
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.1, max: 5, step: 0.1, default: 1.69 },
      { key: "omega_rad_s", label: "Angular velocity ω", unit: "rad/s", min: 0, max: 20, step: 0.25, default: 5 },
    ],
    outputs: (p) => [
      { label: "Rotational kinetic energy KE = ½Iω²", value: 0.5 * p.inertia_kgm2 * p.omega_rad_s ** 2, unit: "J", digits: 2 },
      { label: "Angular momentum L = Iω", value: p.inertia_kgm2 * p.omega_rad_s, unit: "kg·m²/s", digits: 2 },
      { label: "Frequency f = ω/2π", value: p.omega_rad_s / (2 * Math.PI), unit: "rev/s", digits: 2 },
    ],
    latex: (p, o) =>
      `\\begin{aligned} KE_{rot} &= \\tfrac12 I\\omega^2 = \\tfrac12(${p.inertia_kgm2.toFixed(2)})(${p.omega_rad_s.toFixed(2)})^2 = ${o[0].value.toFixed(2)}\\ \\text{J} \\\\ L &= I\\omega = ${o[1].value.toFixed(2)}\\ \\text{kg·m}^2/\\text{s} \\end{aligned}`,
    guided: [
      {
        prompt: "Keep I fixed and increase ω. Observe how the kinetic-energy readout responds.",
        check: {
          question: "If ω doubles at fixed I, rotational kinetic energy…",
          options: ["Doubles", "Quadruples", "Halves"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Reset, then increase I while keeping ω fixed.",
        check: {
          question: "At fixed ω, rotational kinetic energy is…",
          options: ["Independent of I", "Directly proportional to I", "Inversely proportional to I"],
          answerIndex: 1,
        },
      },
    ],
  },

  // §1.3.1 Radius of gyration.
  "1.3.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §1.2.1 Radius of Gyration (printed pp.4–5): K = sqrt(I/M).",
    params: [
      { key: "mass_kg", label: "Total mass M", unit: "kg", min: 0.5, max: 20, step: 0.5, default: 3 },
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.01, max: 10, step: 0.01, default: 1.69 },
    ],
    outputs: (p) => {
      const k = Math.sqrt(p.inertia_kgm2 / p.mass_kg);
      return [
        { label: "Radius of gyration K = √(I/M)", value: k, unit: "m", digits: 3 },
        { label: "Inferred inertia I = MK²", value: p.mass_kg * k * k, unit: "kg·m²", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} K &= \\sqrt{I/M} = \\sqrt{${p.inertia_kgm2.toFixed(2)} / ${p.mass_kg.toFixed(1)}} = ${o[0].value.toFixed(3)}\\ \\text{m} \\\\ I &= MK^2 = ${o[1].value.toFixed(3)}\\ \\text{kg·m}^2 \\end{aligned}`,
    guided: [
      {
        prompt: "Increase I while keeping M fixed. The mass is shown concentrated at radius K.",
        check: {
          question: "When I increases at fixed M, K…",
          options: ["Decreases", "Stays fixed", "Increases"],
          answerIndex: 2,
        },
      },
      {
        prompt: "Now increase M while keeping I fixed.",
        check: {
          question: "At fixed I, a larger total mass makes K…",
          options: ["Smaller", "Larger", "Unchanged"],
          answerIndex: 0,
        },
      },
    ],
  },

  // §1.4.1 Thin uniform rod about centre or end.
  "1.4.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §1.3.1–1.3.2 Uniform Rod (printed pp.6–7): I_centre = ML²/12, I_end = ML²/3.",
    params: [
      { key: "mass_kg", label: "Rod mass M", unit: "kg", min: 0.1, max: 10, step: 0.1, default: 3 },
      { key: "length_m", label: "Rod length L", unit: "m", min: 0.2, max: 5, step: 0.1, default: 1.3 },
      { key: "axis_mode", label: "Axis position (0 centre, 1 end)", unit: "", min: 0, max: 1, step: 1, default: 0 },
    ],
    outputs: (p) => {
      const end = p.axis_mode >= 0.5;
      const i = end ? p.mass_kg * p.length_m ** 2 / 3 : p.mass_kg * p.length_m ** 2 / 12;
      return [
        { label: end ? "I_end = ML²/3" : "I_centre = ML²/12", value: i, unit: "kg·m²", digits: 3 },
        { label: "Radius of gyration K = √(I/M)", value: Math.sqrt(i / p.mass_kg), unit: "m", digits: 3 },
      ];
    },
    latex: (p, o) =>
      p.axis_mode >= 0.5
        ? `\\begin{aligned} I_{end} &= ML^2/3 = ${p.mass_kg.toFixed(1)}(${p.length_m.toFixed(1)})^2/3 = ${o[0].value.toFixed(3)}\\ \\text{kg·m}^2 \\end{aligned}`
        : `\\begin{aligned} I_{centre} &= ML^2/12 = ${p.mass_kg.toFixed(1)}(${p.length_m.toFixed(1)})^2/12 = ${o[0].value.toFixed(3)}\\ \\text{kg·m}^2 \\end{aligned}`,
    guided: [
      {
        prompt: "Switch the axis between the centre and one end.",
        check: {
          question: "For the same rod, the moment of inertia is…",
          options: ["Same at both axes", "Larger about the end", "Smaller about the end"],
          answerIndex: 1,
        },
      },
      {
        prompt: "At the end axis, increase L and observe I.",
        check: {
          question: "I_end is proportional to…",
          options: ["L", "L²", "1/L"],
          answerIndex: 1,
        },
      },
    ],
  },

  // §1.5 Torque and angular acceleration.
  "1.5": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §1.2 Torque and Angular Acceleration (printed pp.9–10): τ = Iα.",
    params: [
      { key: "torque_nm", label: "Applied torque τ", unit: "N·m", min: 0, max: 50, step: 0.5, default: 11.76 },
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.1, max: 10, step: 0.1, default: 0.96 },
      { key: "radius_m", label: "Point radius r", unit: "m", min: 0.1, max: 3, step: 0.1, default: 1.2 },
    ],
    outputs: (p) => {
      const alpha = p.torque_nm / p.inertia_kgm2;
      return [
        { label: "Angular acceleration α = τ/I", value: alpha, unit: "rad/s²", digits: 2 },
        { label: "Tangential acceleration a = αr", value: alpha * p.radius_m, unit: "m/s²", digits: 2 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} \\alpha &= \\tau/I = ${p.torque_nm.toFixed(2)} / ${p.inertia_kgm2.toFixed(2)} = ${o[0].value.toFixed(2)}\\ \\text{rad/s}^2 \\\\ a &= \\alpha r = ${o[1].value.toFixed(2)}\\ \\text{m/s}^2 \\end{aligned}`,
    guided: [
      {
        prompt: "Increase τ while keeping I fixed.",
        check: {
          question: "Doubling τ at fixed I doubles…",
          options: ["Angular acceleration α", "Moment of inertia I", "Radius r"],
          answerIndex: 0,
        },
      },
      {
        prompt: "Now increase I while keeping τ fixed.",
        check: {
          question: "A larger I at fixed τ produces…",
          options: ["A larger α", "A smaller α", "No change in α"],
          answerIndex: 1,
        },
      },
    ],
  },

  // §1.6 Work and power in rotational motion.
  "1.6": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §1.3 Work and Power in Rotational Motion (printed pp.11–12): W = τθ, P = τω.",
    params: [
      { key: "torque_nm", label: "Applied torque τ", unit: "N·m", min: 0, max: 5000, step: 10, default: 1272.72 },
      { key: "angle_rad", label: "Angular displacement θ", unit: "rad", min: 0, max: 20, step: 0.1, default: 2 * Math.PI },
      { key: "time_s", label: "Time t", unit: "s", min: 0.1, max: 20, step: 0.1, default: 1 },
    ],
    outputs: (p) => {
      const work = p.torque_nm * p.angle_rad;
      return [
        { label: "Work W = τθ", value: work, unit: "J", digits: 2 },
        { label: "Average power P = W/t", value: work / p.time_s, unit: "W", digits: 2 },
        { label: "Average angular velocity ω = θ/t", value: p.angle_rad / p.time_s, unit: "rad/s", digits: 2 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} W &= \\tau\\theta = ${p.torque_nm.toFixed(2)} \\times ${p.angle_rad.toFixed(2)} = ${o[0].value.toFixed(2)}\\ \\text{J} \\\\ P &= W/t = ${o[1].value.toFixed(2)}\\ \\text{W} \\end{aligned}`,
    guided: [
      {
        prompt: "Increase θ with τ fixed and observe work.",
        check: {
          question: "Rotational work W = τθ is…",
          options: ["Independent of θ", "Directly proportional to θ", "Inverse to θ"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Increase time t without changing work.",
        check: {
          question: "A longer time for the same work gives…",
          options: ["Lower average power", "Higher average power", "No change in power"],
          answerIndex: 0,
        },
      },
    ],
  },

  // §1.7.1 Angular momentum of a rigid body.
  "1.7.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §Angular Momentum (printed p.13): L = Iω.",
    params: [
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.1, max: 10, step: 0.1, default: 3 },
      { key: "omega_rad_s", label: "Angular velocity ω", unit: "rad/s", min: -20, max: 20, step: 0.25, default: 4 },
    ],
    outputs: (p) => [
      { label: "Angular momentum L = Iω", value: p.inertia_kgm2 * p.omega_rad_s, unit: "kg·m²/s", digits: 2 },
      { label: "Rotational kinetic energy KE", value: 0.5 * p.inertia_kgm2 * p.omega_rad_s ** 2, unit: "J", digits: 2 },
    ],
    latex: (p, o) =>
      `\\begin{aligned} L &= I\\omega = ${p.inertia_kgm2.toFixed(2)} \\times ${p.omega_rad_s.toFixed(2)} = ${o[0].value.toFixed(2)}\\ \\text{kg·m}^2/\\text{s} \\\\ KE &= \\tfrac12 I\\omega^2 = ${o[1].value.toFixed(2)}\\ \\text{J} \\end{aligned}`,
    guided: [
      {
        prompt: "Keep I fixed and reverse the sign of ω.",
        check: {
          question: "Reversing ω reverses the…",
          options: ["Moment of inertia", "Direction of angular momentum", "Magnitude of angular momentum only"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Compare positive and negative equal-magnitude velocities.",
        check: {
          question: "Their rotational kinetic energies…",
          options: ["Are equal", "Have opposite signs", "Are different magnitudes"],
          answerIndex: 0,
        },
      },
    ],
  },

  // §1.7.2 Relation between angular momentum and torque.
  "1.7.2": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.1 §Torque and Angular Momentum (printed pp.14–15): τ = dL/dt and τ = Iα.",
    params: [
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.1, max: 10, step: 0.1, default: 3 },
      { key: "omega_initial", label: "Initial ω", unit: "rad/s", min: -20, max: 20, step: 0.25, default: 4 },
      { key: "omega_final", label: "Final ω", unit: "rad/s", min: -20, max: 20, step: 0.25, default: 8 },
      { key: "time_s", label: "Time interval Δt", unit: "s", min: 0.1, max: 20, step: 0.1, default: 2 },
    ],
    outputs: (p) => {
      const li = p.inertia_kgm2 * p.omega_initial;
      const lf = p.inertia_kgm2 * p.omega_final;
      const delta = lf - li;
      const torque = delta / p.time_s;
      return [
        { label: "Change in angular momentum ΔL", value: delta, unit: "kg·m²/s", digits: 2 },
        { label: "Average torque τ = ΔL/Δt", value: torque, unit: "N·m", digits: 2 },
        { label: "Angular acceleration α = Δω/Δt", value: (p.omega_final - p.omega_initial) / p.time_s, unit: "rad/s²", digits: 2 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} \\Delta L &= I(\\omega_f-\\omega_i) = ${o[0].value.toFixed(2)}\\ \\text{kg·m}^2/\\text{s} \\\\ \\tau &= \\Delta L/\\Delta t = ${o[1].value.toFixed(2)}\\ \\text{N·m} \\end{aligned}`,
    guided: [
      {
        prompt: "Increase ω_f while keeping ω_i and Δt fixed.",
        check: {
          question: "The change ΔL becomes…",
          options: ["Smaller", "Larger", "Unchanged"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Increase Δt while keeping the velocity change fixed.",
        check: {
          question: "The average torque τ = ΔL/Δt…",
          options: ["Decreases", "Increases", "Does not depend on Δt"],
          answerIndex: 0,
        },
      },
    ],
  },

  // Chapter 2 — Characteristics of simple harmonic motion.
  "2.1.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.2.1 Equation and Terminologies of SHM (printed pp.25–28): y=r sinωt.",
    params: [
      { key: "amplitude_m", label: "Amplitude r", unit: "m", min: 0.1, max: 2, step: 0.05, default: 0.8 },
      { key: "omega_rad_s", label: "Angular frequency ω", unit: "rad/s", min: 0.5, max: 10, step: 0.25, default: 2 },
      { key: "time_s", label: "Time t", unit: "s", min: 0, max: 20, step: 0.05, default: 0 },
    ],
    outputs: (p) => {
      const y = p.amplitude_m * Math.sin(p.omega_rad_s * p.time_s);
      const v = p.amplitude_m * p.omega_rad_s * Math.cos(p.omega_rad_s * p.time_s);
      const a = -(p.omega_rad_s ** 2) * y;
      return [
        { label: "Displacement y = r sinωt", value: y, unit: "m", digits: 3 },
        { label: "Velocity v = rω cosωt", value: v, unit: "m/s", digits: 3 },
        { label: "Acceleration a = −ω²y", value: a, unit: "m/s²", digits: 3 },
        { label: "Period T = 2π/ω", value: (2 * Math.PI) / p.omega_rad_s, unit: "s", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} y &= r\\sin(\\omega t) = ${o[0].value.toFixed(3)}\\ \\text{m} \\\\ v &= r\\omega\\cos(\\omega t) = ${o[1].value.toFixed(3)}\\ \\text{m/s} \\\\ a &= -\\omega^2y = ${o[2].value.toFixed(3)}\\ \\text{m/s}^2 \\end{aligned}`,
    guided: [
      {
        prompt: "Move time t through one period. Watch y, v, and a change together.",
        check: {
          question: "At the mean position (y = 0), acceleration is…",
          options: ["Maximum", "Zero", "Minimum negative"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Set t to an extreme position.",
        check: {
          question: "At an extreme position, velocity is…",
          options: ["Zero", "Maximum", "Unchanged"],
          answerIndex: 0,
        },
      },
    ],
  },

  "2.2": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.3 Energy in SHM (printed pp.29–30): PE=½mω²y² and KE=½mω²(r²−y²).",
    params: [
      { key: "mass_kg", label: "Particle mass m", unit: "kg", min: 0.1, max: 10, step: 0.1, default: 0.1 },
      { key: "amplitude_m", label: "Amplitude r", unit: "m", min: 0.1, max: 2, step: 0.05, default: 0.5 },
      { key: "omega_rad_s", label: "Angular frequency ω", unit: "rad/s", min: 0.5, max: 10, step: 0.25, default: 3.14 },
      { key: "displacement_m", label: "Displacement y", unit: "m", min: -2, max: 2, step: 0.05, default: 0.3 },
    ],
    outputs: (p) => {
      const y = Math.min(p.amplitude_m, Math.max(-p.amplitude_m, p.displacement_m));
      const pe = 0.5 * p.mass_kg * p.omega_rad_s ** 2 * y * y;
      const ke = 0.5 * p.mass_kg * p.omega_rad_s ** 2 * (p.amplitude_m ** 2 - y * y);
      return [
        { label: "Potential energy PE", value: pe, unit: "J", digits: 3 },
        { label: "Kinetic energy KE", value: Math.max(0, ke), unit: "J", digits: 3 },
        { label: "Total energy E", value: 0.5 * p.mass_kg * p.omega_rad_s ** 2 * p.amplitude_m ** 2, unit: "J", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} PE &= \\tfrac12m\\omega^2y^2 = ${o[0].value.toFixed(3)}\\ \\text{J} \\\\ KE &= ${o[1].value.toFixed(3)}\\ \\text{J} \\\\ E &= PE+KE = ${o[2].value.toFixed(3)}\\ \\text{J} \\end{aligned}`,
    guided: [
      {
        prompt: "Set displacement y to zero, the mean position.",
        check: {
          question: "At y = 0, which energy is greatest?",
          options: ["Potential energy", "Kinetic energy", "Both are zero"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Set displacement to the amplitude r.",
        check: {
          question: "At an extreme position, kinetic energy is…",
          options: ["Maximum", "Zero", "Equal to potential energy"],
          answerIndex: 1,
        },
      },
    ],
  },

  "2.3.1": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.4.1 Horizontal spring–mass system: T=2π√(m/k), ω=√(k/m).",
    params: [
      { key: "mass_kg", label: "Mass m", unit: "kg", min: 0.1, max: 10, step: 0.1, default: 2 },
      { key: "spring_k", label: "Spring constant k", unit: "N/m", min: 10, max: 1000, step: 10, default: 200 },
      { key: "amplitude_m", label: "Amplitude r", unit: "m", min: 0.05, max: 1, step: 0.05, default: 0.15 },
    ],
    outputs: (p) => {
      const omega = Math.sqrt(p.spring_k / p.mass_kg);
      return [
        { label: "Angular frequency ω = √(k/m)", value: omega, unit: "rad/s", digits: 3 },
        { label: "Period T = 2π√(m/k)", value: (2 * Math.PI) / omega, unit: "s", digits: 3 },
        { label: "Maximum speed v_max = rω", value: p.amplitude_m * omega, unit: "m/s", digits: 3 },
        { label: "Maximum acceleration a_max = rω²", value: p.amplitude_m * omega ** 2, unit: "m/s²", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} \\omega &= \\sqrt{k/m} = ${o[0].value.toFixed(3)}\\ \\text{rad/s} \\\\ T &= 2\\pi\\sqrt{m/k} = ${o[1].value.toFixed(3)}\\ \\text{s} \\end{aligned}`,
    guided: [
      {
        prompt: "Increase m while keeping k fixed.",
        check: {
          question: "The period of a horizontal spring–mass system…",
          options: ["Decreases", "Increases", "Is independent of m"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Increase k while keeping m fixed.",
        check: {
          question: "A stiffer spring makes the period…",
          options: ["Smaller", "Larger", "Unchanged"],
          answerIndex: 0,
        },
      },
    ],
  },

  "2.3.2": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.4.1 Vertical motion of a spring–mass system (printed pp.30–31): T=2π√(m/k).",
    params: [
      { key: "mass_kg", label: "Mass m", unit: "kg", min: 0.1, max: 20, step: 0.1, default: 5 },
      { key: "spring_k", label: "Spring constant k", unit: "N/m", min: 10, max: 1000, step: 10, default: 196 },
      { key: "extension_m", label: "Equilibrium extension x", unit: "m", min: 0.05, max: 2, step: 0.05, default: 0.25 },
    ],
    outputs: (p) => {
      const omega = Math.sqrt(p.spring_k / p.mass_kg);
      const inferredK = p.mass_kg * 9.8 / p.extension_m;
      return [
        { label: "Spring constant k = mg/x", value: inferredK, unit: "N/m", digits: 2 },
        { label: "Angular frequency ω = √(k/m)", value: omega, unit: "rad/s", digits: 3 },
        { label: "Period T = 2π√(m/k)", value: (2 * Math.PI) / omega, unit: "s", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} k &= mg/x = ${o[0].value.toFixed(2)}\\ \\text{N/m} \\\\ T &= 2\\pi\\sqrt{m/k} = ${o[2].value.toFixed(3)}\\ \\text{s} \\end{aligned}`,
    guided: [
      {
        prompt: "Compare the equilibrium extension x with mass m.",
        check: {
          question: "At equilibrium, Hooke’s law gives…",
          options: ["kx = mg", "kx = 0", "mg = kx²"],
          answerIndex: 0,
        },
      },
      {
        prompt: "Change m while keeping k fixed.",
        check: {
          question: "Does gravity change the vertical SHM period?",
          options: ["No; T depends on m/k", "Yes; it depends only on g", "Only at large amplitudes"],
          answerIndex: 0,
        },
      },
    ],
  },

  "2.3.3": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.5 Simple Pendulum (printed pp.31–33): T=2π√(l/g), g≈9.8 m/s².",
    params: [
      { key: "length_m", label: "Pendulum length l", unit: "m", min: 0.1, max: 5, step: 0.05, default: 1 },
      { key: "gravity_m_s2", label: "Gravity g", unit: "m/s²", min: 1.62, max: 15, step: 0.01, default: 9.8 },
      { key: "angle_deg", label: "Initial angle θ", unit: "°", min: 1, max: 20, step: 1, default: 5 },
    ],
    outputs: (p) => {
      const angle = p.angle_deg * Math.PI / 180;
      const t = (2 * Math.PI) * Math.sqrt(p.length_m / p.gravity_m_s2);
      const omega = Math.sqrt(p.gravity_m_s2 / p.length_m);
      return [
        { label: "Period T = 2π√(l/g)", value: t, unit: "s", digits: 3 },
        { label: "Frequency f = 1/T", value: 1 / t, unit: "Hz", digits: 3 },
        { label: "Maximum speed v ≈ ωlθ", value: omega * p.length_m * angle, unit: "m/s", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} T &= 2\\pi\\sqrt{l/g} = 2\\pi\\sqrt{${p.length_m.toFixed(2)}/${p.gravity_m_s2.toFixed(2)}} = ${o[0].value.toFixed(3)}\\ \\text{s} \\\\ f &= ${o[1].value.toFixed(3)}\\ \\text{Hz} \\end{aligned}`,
    guided: [
      {
        prompt: "Double the pendulum length.",
        check: {
          question: "The period increases by a factor of…",
          options: ["2", "√2", "4"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Move to a location with lower gravity.",
        check: {
          question: "Lower g makes the period…",
          options: ["Smaller", "Larger", "Unchanged"],
          answerIndex: 1,
        },
      },
    ],
  },

  "2.4": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.6 Angular SHM (printed pp.34–35): τ=−kθ, T=2π√(I/k).",
    params: [
      { key: "inertia_kgm2", label: "Moment of inertia I", unit: "kg·m²", min: 0.01, max: 1, step: 0.01, default: 0.05 },
      { key: "torsion_nm", label: "Torsional constant k", unit: "N·m/rad", min: 0.01, max: 2, step: 0.01, default: 0.1 },
      { key: "angle_deg", label: "Angular displacement θ", unit: "°", min: 1, max: 45, step: 1, default: 20 },
    ],
    outputs: (p) => {
      const theta = p.angle_deg * Math.PI / 180;
      const omega = Math.sqrt(p.torsion_nm / p.inertia_kgm2);
      return [
        { label: "Angular frequency ω = √(k/I)", value: omega, unit: "rad/s", digits: 3 },
        { label: "Period T = 2π√(I/k)", value: (2 * Math.PI) / omega, unit: "s", digits: 3 },
        { label: "Restoring torque τ = −kθ", value: -p.torsion_nm * theta, unit: "N·m", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} \\omega &= \\sqrt{k/I} = ${o[0].value.toFixed(3)}\\ \\text{rad/s} \\\\ T &= 2\\pi\\sqrt{I/k} = ${o[1].value.toFixed(3)}\\ \\text{s} \\end{aligned}`,
    guided: [
      {
        prompt: "Increase the torsional constant k.",
        check: {
          question: "The restoring torque and angular frequency…",
          options: ["Both increase", "Both decrease", "Torque decreases, ω increases"],
          answerIndex: 0,
        },
      },
      {
        prompt: "Increase the disc moment of inertia I.",
        check: {
          question: "The period of angular SHM…",
          options: ["Decreases", "Increases", "Remains the same"],
          answerIndex: 1,
        },
      },
    ],
  },

  "2.5": {
    renderer: "canvas2d",
    sourceRef:
      "CDC Grade 12 Physics, Ch.2 §2.6 Oscillatory Motion (printed pp.35–37): free, damped, forced, and resonant vibration.",
    params: [
      { key: "natural_hz", label: "Natural frequency f₀", unit: "Hz", min: 0.25, max: 5, step: 0.25, default: 1 },
      { key: "driving_hz", label: "Driving frequency f", unit: "Hz", min: 0.25, max: 5, step: 0.25, default: 1 },
      { key: "damping", label: "Damping factor", unit: "", min: 0, max: 1, step: 0.05, default: 0.2 },
    ],
    outputs: (p) => {
      const detuning = Math.abs(p.driving_hz - p.natural_hz);
      const response = 1 / Math.sqrt(detuning ** 2 + p.damping ** 2);
      return [
        { label: "Frequency mismatch |f−f₀|", value: detuning, unit: "Hz", digits: 3 },
        { label: "Relative response", value: response, unit: "", digits: 3 },
        { label: "Natural period T₀ = 1/f₀", value: 1 / p.natural_hz, unit: "s", digits: 3 },
      ];
    },
    latex: (p, o) =>
      `\\begin{aligned} T_0 &= 1/f_0 = ${o[2].value.toFixed(3)}\\ \\text{s} \\\\ |f-f_0| &= ${o[0].value.toFixed(3)}\\ \\text{Hz} \\\\ A_{rel} &= ${o[1].value.toFixed(3)} \\end{aligned}`,
    guided: [
      {
        prompt: "Set the driving frequency equal to the natural frequency.",
        check: {
          question: "At resonance, the relative response is…",
          options: ["Minimum", "Maximum for a given damping", "Independent of damping"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Increase the damping factor.",
        check: {
          question: "Greater damping generally makes oscillation amplitude…",
          options: ["Larger", "Smaller", "Unchanged"],
          answerIndex: 1,
        },
      },
    ],
  },

  // Chapter 3 — Fluid Statics and Fluid Dynamics.
  "3.1.1": {
    renderer: "canvas2d",
    sourceRef: "CDC Grade 12 Physics, Ch.3 §Pascal's Law and Archimedes' Principle (printed pp.45–48): U=Vρg.",
    params: [
      { key: "volume_m3", label: "Displaced volume V", unit: "m³", min: 0.001, max: 0.1, step: 0.001, default: 0.02 },
      { key: "fluid_density", label: "Fluid density ρ", unit: "kg/m³", min: 500, max: 13600, step: 50, default: 1000 },
    ],
    outputs: (p) => [
      { label: "Upthrust U = Vρg", value: p.volume_m3 * p.fluid_density * 9.8, unit: "N", digits: 2 },
      { label: "Displaced fluid mass", value: p.volume_m3 * p.fluid_density, unit: "kg", digits: 3 },
    ],
    latex: (p, o) => `\\begin{aligned} U &= V\\rho g = ${p.volume_m3.toFixed(3)}(${p.fluid_density.toFixed(0)})(9.8) = ${o[0].value.toFixed(2)}\\ \\text{N} \\end{aligned}`,
    guided: [
      { prompt: "Increase the displaced volume while keeping fluid density fixed.", check: { question: "Upthrust…", options: ["Decreases", "Increases proportionally", "Is unchanged"], answerIndex: 1 } },
      { prompt: "Compare water with mercury by increasing fluid density.", check: { question: "At fixed displaced volume, denser fluid gives…", options: ["Greater upthrust", "Smaller upthrust", "No upthrust"], answerIndex: 0 } },
    ],
  },
  "3.2.1": {
    renderer: "canvas2d",
    sourceRef: "CDC Grade 12 Physics, Ch.3 §Pressure in a Fluid (printed pp.45–46): P=hρg.",
    params: [
      { key: "depth_m", label: "Depth h", unit: "m", min: 0, max: 20, step: 0.1, default: 5 },
      { key: "density", label: "Fluid density ρ", unit: "kg/m³", min: 500, max: 13600, step: 50, default: 1000 },
      { key: "atmosphere_pa", label: "Atmospheric pressure", unit: "Pa", min: 0, max: 101325, step: 325, default: 101325 },
    ],
    outputs: (p) => [
      { label: "Gauge pressure hρg", value: p.depth_m * p.density * 9.8, unit: "Pa", digits: 1 },
      { label: "Absolute pressure P₀+hρg", value: p.atmosphere_pa + p.depth_m * p.density * 9.8, unit: "Pa", digits: 1 },
    ],
    latex: (p, o) => `\\begin{aligned} P_g &= h\\rho g = ${o[0].value.toFixed(1)}\\ \\text{Pa} \\\\ P &= P_0+P_g = ${o[1].value.toFixed(1)}\\ \\text{Pa} \\end{aligned}`,
    guided: [
      { prompt: "Increase depth h while keeping density fixed.", check: { question: "Pressure increases…", options: ["Linearly with depth", "With h²", "Only in gases"], answerIndex: 0 } },
      { prompt: "Set a vacuum or sea-level atmosphere and compare depth pressure.", check: { question: "Gauge pressure excludes…", options: ["Fluid density", "Atmospheric pressure", "Depth"], answerIndex: 1 } },
    ],
  },
  "3.3.1": {
    renderer: "canvas2d",
    sourceRef: "CDC Grade 12 Physics, Ch.3 §Equilibrium of Floating Bodies (printed pp.48–49): floating equilibrium: W=U.",
    params: [
      { key: "body_density", label: "Body density", unit: "kg/m³", min: 100, max: 3000, step: 50, default: 700 },
      { key: "fluid_density", label: "Fluid density", unit: "kg/m³", min: 500, max: 13600, step: 50, default: 1000 },
      { key: "body_volume", label: "Body volume", unit: "m³", min: 0.001, max: 0.1, step: 0.001, default: 0.02 },
    ],
    outputs: (p) => {
      const fraction = Math.min(1, p.body_density / p.fluid_density);
      return [
        { label: "Immersed fraction", value: fraction, unit: "", digits: 3 },
        { label: "Displaced volume", value: p.body_volume * fraction, unit: "m³", digits: 4 },
        { label: "Equilibrium condition", value: p.body_volume * p.body_density * 9.8 - p.body_volume * fraction * p.fluid_density * 9.8, unit: "N net", digits: 3 },
      ];
    },
    latex: (p, o) => `\\begin{aligned} f &= \\rho_b/\\rho_f = ${o[0].value.toFixed(3)} \\\\ V_{disp} &= fV = ${o[1].value.toFixed(4)}\\ \\text{m}^3 \\end{aligned}`,
    guided: [
      { prompt: "Set body density below fluid density.", check: { question: "The body floats if…", options: ["ρ_body < ρ_fluid", "ρ_body > ρ_fluid", "Volume is zero"], answerIndex: 0 } },
      { prompt: "Compare denser and less-dense bodies.", check: { question: "A denser floating body has…", options: ["A smaller immersed fraction", "A larger immersed fraction", "No displaced volume"], answerIndex: 1 } },
    ],
  },
  "3.4.1": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Molecular Theory of Surface Tension (printed pp.50–52): F/L.",
    params:[{key:"force_n",label:"Tangential force F",unit:"N",min:0,max:0.01,step:0.0001,default:0.002},{key:"length_m",label:"Contact length L",unit:"m",min:0.01,max:1,step:0.01,default:0.1}],
    outputs:(p)=>[{label:"Surface tension T=F/L",value:p.force_n/p.length_m,unit:"N/m",digits:4},{label:"Surface force over length",value:p.force_n,unit:"N",digits:4}],
    latex:(p,o)=>`\\begin{aligned} T &= F/L = ${o[0].value.toFixed(4)}\\ \\text{N/m} \\end{aligned}`,
    guided:[{prompt:"Increase the tangential force at fixed contact length.",check:{question:"Surface tension…",options:["Increases","Decreases","Is unaffected"],answerIndex:0}}],
  },
  "3.4.2": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Examples of Surface Tension (printed pp.50–52).",
    params:[{key:"temperature_c",label:"Liquid temperature",unit:"°C",min:0,max:100,step:1,default:20},{key:"soap_fraction",label:"Soap concentration",unit:"fraction",min:0,max:1,step:0.05,default:0}],
    outputs:(p)=>[{label:"Relative surface tension",value:Math.max(0.15,1-p.temperature_c/500-p.soap_fraction*0.45),unit:"relative",digits:3}],
    latex:(p,o)=>`\\begin{aligned} T_{rel} &\\approx ${o[0].value.toFixed(3)} \\end{aligned}`,
    guided:[{prompt:"Increase soap concentration.",check:{question:"Soap generally…",options:["Raises surface tension","Lowers surface tension","Has no effect"],answerIndex:1}},{prompt:"Increase temperature.",check:{question:"Temperature generally reduces…",options:["Surface tension","Density only","Gravity"],answerIndex:0}}],
  },
  "3.5.1": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Surface Energy (printed pp.52–53): W=TΔA.",
    params:[{key:"tension_nm",label:"Surface tension T",unit:"N/m",min:0.01,max:0.1,step:0.001,default:0.072},{key:"area_m2",label:"Area increase ΔA",unit:"m²",min:0.0001,max:0.01,step:0.0001,default:0.002}],
    outputs:(p)=>[{label:"Surface energy W=TΔA",value:p.tension_nm*p.area_m2,unit:"J",digits:6},{label:"Work for soap film (2 surfaces)",value:2*p.tension_nm*p.area_m2/2,unit:"J",digits:6}],
    latex:(p,o)=>`\\begin{aligned} W &= T\\Delta A = ${o[0].value.toExponential(3)}\\ \\text{J} \\end{aligned}`,
    guided:[{prompt:"Increase surface area.",check:{question:"Required work…",options:["Increases linearly","Decreases","Is zero"],answerIndex:0}}],
  },
  "3.5.2": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Surface Energy and Liquid Surface Shape (printed pp.52–54).",
    params:[{key:"surface_area",label:"Relative surface area",unit:"relative",min:0.5,max:3,step:0.1,default:1},{key:"cohesion",label:"Cohesive tendency",unit:"relative",min:0.1,max:2,step:0.1,default:1}],
    outputs:(p)=>[{label:"Relative shape tendency",value:p.cohesion/p.surface_area,unit:"",digits:3}],
    latex:(p,o)=>`\\begin{aligned} T_{shape} &\\propto cohesion/area = ${o[0].value.toFixed(3)} \\end{aligned}`,
    guided:[{prompt:"Reduce surface area.",check:{question:"Liquids tend toward…",options:["Minimum surface area", "Maximum surface area","A flat shape only"],answerIndex:0}}],
  },
  "3.6.1": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Angle of Contact (printed pp.53–54).",
    params:[{key:"angle_deg",label:"Angle of contact θ",unit:"°",min:0,max:180,step:1,default:30},{key:"adhesion",label:"Relative adhesion",unit:"",min:0.1,max:2,step:0.1,default:1}],
    outputs:(p)=>[{label:"Wetting category",value:p.angle_deg<90?1:p.angle_deg<150?0:-1,unit:"1 wet / 0 partial / -1 poor",digits:0},{label:"Angle in radians",value:p.angle_deg*Math.PI/180,unit:"rad",digits:3}],
    latex:(p,o)=>`\\begin{aligned} \\theta &= ${p.angle_deg.toFixed(0)}^\\circ = ${o[1].value.toFixed(3)}\\ \\text{rad} \\end{aligned}`,
    guided:[{prompt:"Set θ below 90°.",check:{question:"Water-glass type wetting is…",options:["Poor wetting","Good wetting","No adhesion"],answerIndex:1}},{prompt:"Set θ above 90°.",check:{question:"This indicates…",options:["Cohesion dominates","Adhesion dominates","Surface tension is zero"],answerIndex:0}}],
  },
  "3.6.2": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Capillarity (printed pp.54–55): h=2T cosθ/(rρg).",
    params:[{key:"radius_m",label:"Tube radius r",unit:"m",min:0.0001,max:0.01,step:0.0001,default:0.001},{key:"tension_nm",label:"Surface tension T",unit:"N/m",min:0.01,max:0.1,step:0.001,default:0.072},{key:"density",label:"Liquid density ρ",unit:"kg/m³",min:500,max:13600,step:50,default:1000},{key:"angle_deg",label:"Contact angle θ",unit:"°",min:0,max:180,step:1,default:0}],
    outputs:(p)=>[{label:"Capillary rise h",value:(2*p.tension_nm*Math.cos(p.angle_deg*Math.PI/180))/(p.radius_m*p.density*9.8),unit:"m",digits:4},{label:"Rise direction",value:Math.cos(p.angle_deg*Math.PI/180)>=0?1:-1,unit:"1 rise / -1 fall",digits:0}],
    latex:(p,o)=>`\\begin{aligned} h &= \\frac{2T\\cos\\theta}{r\\rho g} = ${o[0].value.toFixed(4)}\\ \\text{m} \\end{aligned}`,
    guided:[{prompt:"Decrease tube radius.",check:{question:"Capillary rise…",options:["Increases","Decreases","Does not depend on r"],answerIndex:0}},{prompt:"Set a contact angle above 90°.",check:{question:"The liquid level tends to…",options:["Rise","Fall","Remain exactly flat"],answerIndex:1}}],
  },
  "3.7": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Newton's Law of Viscosity (printed pp.59–60): F=-ηA dv/dx.",
    params:[{key:"area_m2",label:"Area A",unit:"m²",min:0.01,max:2,step:0.01,default:0.5},{key:"eta_pa_s",label:"Viscosity η",unit:"Pa·s",min:0.001,max:2,step:0.001,default:0.1},{key:"gradient_s",label:"Velocity gradient dv/dx",unit:"s⁻¹",min:0,max:100,step:1,default:10}],
    outputs:(p)=>[{label:"Viscous force magnitude",value:p.area_m2*p.eta_pa_s*p.gradient_s,unit:"N",digits:4}],
    latex:(p,o)=>`\\begin{aligned} F &= \\eta A dv/dx = ${o[0].value.toFixed(4)}\\ \\text{N} \\end{aligned}`,
    guided:[{prompt:"Increase the velocity gradient.",check:{question:"Viscous force…",options:["Increases","Decreases","Is unchanged"],answerIndex:0}}],
  },
  "3.8": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Stream-line and Turbulent Flow (printed pp.58–59).",
    params:[{key:"velocity",label:"Flow velocity",unit:"m/s",min:0.1,max:10,step:0.1,default:1},{key:"critical_velocity",label:"Critical velocity",unit:"m/s",min:0.5,max:8,step:0.1,default:3}],
    outputs:(p)=>[{label:"Flow regime",value:p.velocity<p.critical_velocity?0:1,unit:"0 streamline / 1 turbulent",digits:0},{label:"Velocity ratio",value:p.velocity/p.critical_velocity,unit:"",digits:3}],
    latex:(p,o)=>`\\begin{aligned} v/v_c &= ${o[1].value.toFixed(3)} \\\\ & ${o[0].value===0?"Streamline":"Turbulent"} \\end{aligned}`,
    guided:[{prompt:"Raise velocity above the critical value.",check:{question:"Flow becomes…",options:["Laminar","Turbulent","Stationary"],answerIndex:1}}],
  },
  "3.9": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Poiseuille's Formula (printed pp.60–62): V=πΔPr⁴/(8ηl).",
    params:[{key:"pressure_pa",label:"Pressure difference ΔP",unit:"Pa",min:10,max:10000,step:10,default:2000},{key:"radius_m",label:"Tube radius r",unit:"m",min:0.0001,max:0.005,step:0.0001,default:0.001},{key:"viscosity",label:"Viscosity η",unit:"Pa·s",min:0.001,max:0.1,step:0.001,default:0.001},{key:"length_m",label:"Tube length l",unit:"m",min:0.05,max:2,step:0.05,default:0.5}],
    outputs:(p)=>[{label:"Volume flow rate",value:Math.PI*p.pressure_pa*p.radius_m**4/(8*p.viscosity*p.length_m),unit:"m³/s",digits:8},{label:"Radius⁴ sensitivity factor",value:(p.radius_m/0.001)**4,unit:"relative",digits:3}],
    latex:(p,o)=>`\\begin{aligned} V &= \\frac{\\pi\\Delta P r^4}{8\\eta l} = ${o[0].value.toExponential(3)}\\ \\text{m}^3/\\text{s} \\end{aligned}`,
    guided:[{prompt:"Double the tube radius.",check:{question:"Poiseuille flow rate changes by…",options:["Factor 2","Factor 8","Factor 16"],answerIndex:2}},{prompt:"Double viscosity.",check:{question:"Flow rate…",options:["Doubles","Halves","Is unchanged"],answerIndex:1}}],
  },
  "3.10.1": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Stokes' Law (printed pp.62–64): η=2r²(ρ−σ)g/(9v).",
    params:[{key:"radius_m",label:"Sphere radius r",unit:"m",min:0.0001,max:0.01,step:0.0001,default:0.002},{key:"sphere_density",label:"Sphere density ρ",unit:"kg/m³",min:500,max:12000,step:50,default:1050},{key:"fluid_density",label:"Fluid density σ",unit:"kg/m³",min:500,max:1000,step:10,default:1000},{key:"velocity",label:"Terminal velocity v",unit:"m/s",min:0.0001,max:0.1,step:0.0001,default:0.002}],
    outputs:(p)=>[{label:"Viscosity η",value:(2*p.radius_m**2*(p.sphere_density-p.fluid_density)*9.8)/(9*p.velocity),unit:"Pa·s",digits:4},{label:"Terminal settling speed",value:p.velocity,unit:"m/s",digits:5}],
    latex:(p,o)=>`\\begin{aligned} \\eta &= \\frac{2r^2(\\rho-\\sigma)g}{9v} = ${o[0].value.toFixed(4)}\\ \\text{Pa·s} \\end{aligned}`,
    guided:[{prompt:"Increase sphere radius.",check:{question:"Terminal-speed-related viscosity estimate generally…",options:["Depends on r²","Depends on 1/r","Is independent of r"],answerIndex:0}}],
  },
  "3.11": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Equation of Continuity (printed pp.64–66): A₁v₁=A₂v₂.",
    params:[{key:"area1",label:"Area A₁",unit:"m²",min:0.001,max:0.1,step:0.001,default:0.09},{key:"velocity1",label:"Velocity v₁",unit:"m/s",min:0.1,max:10,step:0.1,default:1.2},{key:"area2",label:"Area A₂",unit:"m²",min:0.001,max:0.1,step:0.001,default:0.01}],
    outputs:(p)=>[{label:"Velocity v₂=A₁v₁/A₂",value:p.area1*p.velocity1/p.area2,unit:"m/s",digits:3},{label:"Volume flow rate A₁v₁",value:p.area1*p.velocity1,unit:"m³/s",digits:5},{label:"Area ratio A₁/A₂",value:p.area1/p.area2,unit:"",digits:3}],
    latex:(p,o)=>`\\begin{aligned} v_2 &= A_1v_1/A_2 = ${o[0].value.toFixed(3)}\\ \\text{m/s} \\end{aligned}`,
    guided:[{prompt:"Reduce A₂ while keeping A₁ and v₁ fixed.",check:{question:"v₂…",options:["Increases","Decreases","Stays fixed"],answerIndex:0}},{prompt:"Compare volume flow rates before and after the narrowing.",check:{question:"For incompressible steady flow…",options:["They are equal","They become unequal","The first is always larger"],answerIndex:0}}],
  },
  "3.12.1": {
    renderer:"canvas2d",
    sourceRef:"CDC Grade 12 Physics, Ch.3 §Bernoulli's Theorem (printed pp.66–68): P+½ρv²+ρgh=constant.",
    params:[{key:"pressure1",label:"Pressure P₁",unit:"Pa",min:50000,max:300000,step:1000,default:150000},{key:"pressure2",label:"Pressure P₂",unit:"Pa",min:50000,max:300000,step:1000,default:120000},{key:"velocity1",label:"Velocity v₁",unit:"m/s",min:0,max:30,step:0.1,default:2},{key:"height1",label:"Height h₁",unit:"m",min:0,max:20,step:0.1,default:2},{key:"height2",label:"Height h₂",unit:"m",min:0,max:20,step:0.1,default:1},{key:"density",label:"Density ρ",unit:"kg/m³",min:500,max:13600,step:50,default:1000}],
    outputs:(p)=>[{label:"Kinetic energy term ½ρv₁²",value:0.5*p.density*p.velocity1**2,unit:"J/m³",digits:1},{label:"Velocity v₂ implied",value:Math.sqrt(Math.max(0,p.velocity1**2+2*((p.pressure1-p.pressure2)/p.density+9.8*(p.height1-p.height2)))),unit:"m/s",digits:3},{label:"Bernoulli head difference",value:(p.pressure1-p.pressure2)/p.density+0.5*(p.velocity1**2)+9.8*p.height1-(0.5*0+9.8*p.height2),unit:"m equivalent",digits:3}],
    latex:(p,o)=>`\\begin{aligned} v_2 &= \\sqrt{v_1^2+2[(P_1-P_2)/\\rho+g(h_1-h_2)]} = ${o[1].value.toFixed(3)}\\ \\text{m/s} \\end{aligned}`,
    guided:[{prompt:"Increase pressure difference P₁−P₂.",check:{question:"At fixed geometry, implied v₂…",options:["Tends to increase","Tends to decrease","Is unchanged"],answerIndex:0}},{prompt:"Raise h₂ while keeping h₁ fixed.",check:{question:"For the same pressure and inlet speed, v₂ generally…",options:["Decreases","Increases","Becomes infinite"],answerIndex:0}}],
  },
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
