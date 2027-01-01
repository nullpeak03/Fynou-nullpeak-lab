/**
 * Fully authored guided check bank for Chapter 1 (3 checks per simulation).
 * Each check is tied to the on-stage model and the CDC textbook sourceRef
 * recorded in simulations.ts. Answers are validated against the same
 * formulas as the readouts (see rotationalPhysics.ts).
 */
import type { Simulation } from "./simulations";

export interface GuidedCheck {
  question: string;
  options: string[];
  answerIndex: number;
  /** Shown after the learner answers, to close the reasoning loop. */
  why: string;
}

export const GUIDED_CHECKS: Record<Simulation["type"], GuidedCheck[]> = {
  kinematics: [
    {
      question: "Keep ω fixed and double the radius r. What happens to linear speed v = rω?",
      options: ["It halves", "It doubles", "It stays the same"],
      answerIndex: 1,
      why: "v is directly proportional to r at fixed ω, so doubling r doubles v.",
    },
    {
      question: "Keep r fixed and double ω. How do v and centripetal acceleration a = rω² change?",
      options: ["Both double", "v doubles; a becomes four times larger", "Both become four times larger"],
      answerIndex: 1,
      why: "v ∝ ω, but a ∝ ω², so the acceleration quadruples when ω doubles.",
    },
    {
      question: "Which way does the coral acceleration arrow point in uniform circular motion?",
      options: ["Along the velocity tangent", "Away from the centre", "Toward the rotation axis"],
      answerIndex: 2,
      why: "Centripetal acceleration always points radially inward, toward the axis.",
    },
    {
      question: "In Accelerated α mode with ω₀ = 4 rad/s, α = 2 rad/s² and t = 5 s, the final ω is…",
      options: ["10 rad/s", "14 rad/s", "20 rad/s"],
      answerIndex: 1,
      why: "ω(t) = ω₀ + αt = 4 + 2 × 5 = 14 rad/s.",
    },
  ],
  energy: [
    {
      question: "At fixed moment of inertia I, doubling ω changes rotational KE = ½Iω² by what factor?",
      options: ["×2", "×4", "No change"],
      answerIndex: 1,
      why: "KE depends on ω², so doubling ω gives four times the energy.",
    },
    {
      question: "At fixed ω, doubling I changes KE by what factor?",
      options: ["×2", "×4", "×½"],
      answerIndex: 0,
      why: "KE is linear in I, so doubling inertia doubles the stored energy.",
    },
    {
      question: "Which is the correct expression for rotational kinetic energy?",
      options: ["KE = Iω", "KE = ½Iω²", "KE = I²ω"],
      answerIndex: 1,
      why: "The rotational analogue of ½mv² is ½Iω².",
    },
  ],
  gyration: [
    {
      question: "The radius of gyration K is defined by…",
      options: ["K = I/M", "K = √(I/M)", "K = I·M"],
      answerIndex: 1,
      why: "From I = MK², rearranging gives K = √(I/M).",
    },
    {
      question: "At fixed total mass M, increasing I makes K…",
      options: ["Increase", "Decrease", "Stay the same"],
      answerIndex: 0,
      why: "K grows with √I, so a larger inertia means a larger equivalent radius.",
    },
    {
      question: "For M = 3 kg and K ≈ 0.75 m, I = MK² is closest to…",
      options: ["0.56 kg·m²", "1.69 kg·m²", "3.00 kg·m²"],
      answerIndex: 1,
      why: "3 × 0.75² ≈ 1.69 kg·m², matching the inertia control.",
    },
  ],
  rod: [
    {
      question: "A uniform thin rod rotating about its centre has I = …",
      options: ["ML²/12", "ML²/3", "ML²"],
      answerIndex: 0,
      why: "The centre-of-mass axis gives I = ML²/12.",
    },
    {
      question: "For the same rod, the end-axis inertia (ML²/3) is how many times the centre value (ML²/12)?",
      options: ["The same", "2 times", "4 times"],
      answerIndex: 2,
      why: "(1/3) ÷ (1/12) = 4: moving the axis to the end quadruples I.",
    },
    {
      question: "Why is I larger when the pivot is at the end?",
      options: ["The rod has more mass", "More of the mass lies farther from the axis", "The rod becomes longer"],
      answerIndex: 1,
      why: "I = ∫r² dm: mass farther from the axis contributes much more.",
    },
  ],
  torque: [
    {
      question: "With τ = 12 N·m and I = 1 kg·m², τ = Iα gives α = …",
      options: ["1 rad/s²", "12 rad/s²", "0.083 rad/s²"],
      answerIndex: 1,
      why: "α = τ/I = 12/1 = 12 rad/s².",
    },
    {
      question: "At fixed net torque, increasing I makes angular acceleration…",
      options: ["Increase", "Decrease", "Stay the same"],
      answerIndex: 1,
      why: "α = τ/I, so more rotational inertia means less angular acceleration.",
    },
    {
      question: "At r = 1.2 m and α = 12 rad/s², the tangential acceleration aₜ = αr is…",
      options: ["10.0 m/s²", "14.4 m/s²", "1.2 m/s²"],
      answerIndex: 1,
      why: "aₜ = 12 × 1.2 = 14.4 m/s² (matches the textbook worked example).",
    },
  ],
  power: [
    {
      question: "Work W = τθ requires θ in radians. One full turn (360°) equals…",
      options: ["1 rad", "2π rad", "π rad"],
      answerIndex: 1,
      why: "360° = 2π radians, so a full turn gives W = 2πτ.",
    },
    {
      question: "For the same work W, increasing the time t makes average power P = W/t…",
      options: ["Increase", "Decrease", "Stay the same"],
      answerIndex: 1,
      why: "Power is work per unit time; spreading work over more seconds lowers P.",
    },
    {
      question: "The instantaneous rotational power relationship is…",
      options: ["P = τ/ω", "P = τω", "P = τ + ω"],
      answerIndex: 1,
      why: "P = τω is the rotational analogue of P = Fv.",
    },
  ],
  momentum: [
    {
      question: "For a rigid body with inertia I rotating at ω, angular momentum is…",
      options: ["L = Iω", "L = ½Iω²", "L = I/ω"],
      answerIndex: 0,
      why: "L = Iω; ½Iω² is rotational kinetic energy.",
    },
    {
      question: "Reverse the spin so ω changes sign. What happens to L and to KE?",
      options: ["Both change sign", "L changes sign; KE stays non-negative", "Neither changes"],
      answerIndex: 1,
      why: "L is a signed vector (Iω), but KE = ½Iω² depends on ω² and never becomes negative.",
    },
    {
      question: "At fixed ω, doubling I makes L…",
      options: ["Double", "Halve", "Stay the same"],
      answerIndex: 0,
      why: "L is linear in I, so L doubles.",
    },
  ],
  "torque-change": [
    {
      question: "I = 3 kg·m², ω changes 4 → 8 rad/s in 2 s. The average torque τ = I(ω₂−ω₁)/Δt is…",
      options: ["3 N·m", "6 N·m", "12 N·m"],
      answerIndex: 1,
      why: "τ = 3 × (8−4)/2 = 6 N·m.",
    },
    {
      question: "For the same change in angular momentum, allowing more time makes the required torque…",
      options: ["Larger", "Smaller", "Unchanged"],
      answerIndex: 1,
      why: "τ = ΔL/Δt: a longer interval means a smaller average torque.",
    },
    {
      question: "If ω₂ < ω₁ (the spin slows), the average torque is…",
      options: ["In the spin direction", "Opposite the spin (negative sign)", "Zero"],
      answerIndex: 1,
      why: "A negative Δω gives a torque opposing the motion — a braking torque.",
    },
  ],
  conservation: [
    {
      question: "Pull the hand weights inward (d decreases). What happens to I and ω?",
      options: ["I increases; ω decreases", "I decreases; ω increases", "Both stay constant"],
      answerIndex: 1,
      why: "I = I₀ + 2md² falls as d falls; with L fixed, ω = L/I rises.",
    },
    {
      question: "With zero external torque, as the weights move, angular momentum L…",
      options: ["Increases", "Decreases", "Remains constant"],
      answerIndex: 2,
      why: "τ_ext = 0 ⇒ dL/dt = 0 ⇒ I₁ω₁ = I₂ω₂.",
    },
    {
      question: "I₁ = 3.16 kg·m² at ω₁ = 4 rad/s; after pulling in, I₂ = 1.36 kg·m². The new ω₂ is closest to…",
      options: ["4.00 rad/s", "9.29 rad/s", "12.64 rad/s"],
      answerIndex: 1,
      why: "ω₂ = I₁ω₁/I₂ = (3.16 × 4)/1.36 ≈ 9.29 rad/s.",
    },
  ],
};
