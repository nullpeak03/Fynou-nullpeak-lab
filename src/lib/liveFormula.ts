/**
 * Live, value-substituted formula lines for the Formula Companion panel.
 * Dependency-free Unicode math (the adopted Chapter 1 stack is React + SVG
 * only). Every number comes from the same physics module as the readouts.
 */
import type { Simulation } from "./simulations";
import {
  angularAcceleration,
  angularMomentum,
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
} from "./rotationalPhysics";

type V = Record<string, number>;

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);

export function liveFormulaLines(type: Simulation["type"], v: V): string[] {
  switch (type) {
    case "kinematics": {
      const speed = linearVelocity(v.radius, v.omega);
      const ac = centripetalAcceleration(v.radius, v.omega);
      return [
        `v = rω = ${f2(v.radius)} × ${f2(v.omega)} = ${f2(speed)} m/s`,
        `a_c = rω² = ${f2(v.radius)} × (${f2(v.omega)})² = ${f2(ac)} m/s²`,
      ];
    }
    case "energy": {
      const ke = rotationalKineticEnergy(v.inertia, v.omega);
      const l = angularMomentum(v.inertia, v.omega);
      return [
        `KE = ½Iω² = 0.5 × ${f2(v.inertia)} × (${f2(v.omega)})² = ${f2(ke)} J`,
        `L = Iω = ${f2(v.inertia)} × ${f2(v.omega)} = ${f2(l)} kg·m²/s`,
      ];
    }
    case "gyration": {
      const k = radiusOfGyration(v.inertia, v.mass);
      return [
        `K = √(I/M) = √(${f2(v.inertia)} / ${f2(v.mass)}) = ${f3(k)} m`,
        `I = MK² = ${f2(v.mass)} × (${f3(k)})² ≈ ${f2(v.inertia)} kg·m²`,
      ];
    }
    case "rod": {
      const end = v.axis > 0.5;
      const i = rodMomentOfInertia(v.mass, v.length, end ? "end" : "centre");
      const formula = end ? "ML²/3" : "ML²/12";
      return [
        `I = ${formula} = ${f2(v.mass)} × ${f2(v.length)}² ${end ? "/ 3" : "/ 12"} = ${f3(i)} kg·m²`,
        `K = √(I/M) = ${f3(radiusOfGyration(i, v.mass))} m`,
      ];
    }
    case "torque": {
      const alpha = angularAcceleration(v.torque, v.inertia);
      const at = tangentialAcceleration(alpha, v.radius);
      return [
        `α = τ/I = ${f2(v.torque)} / ${f2(v.inertia)} = ${f2(alpha)} rad/s²`,
        `aₜ = αr = ${f2(alpha)} × ${f2(v.radius)} = ${f2(at)} m/s²`,
      ];
    }
    case "power": {
      const theta = (v.angle * Math.PI) / 180;
      const work = rotationalWork(v.torque, theta);
      const power = averageRotationalPower(work, v.time);
      return [
        `θ = ${f2(v.angle)}° × π/180 = ${f2(theta)} rad`,
        `W = τθ = ${f2(v.torque)} × ${f2(theta)} = ${f2(work)} J`,
        `P = W/t = ${f2(work)} / ${f2(v.time)} = ${f2(power)} W`,
      ];
    }
    case "momentum": {
      const l = angularMomentum(v.inertia, v.omega);
      return [
        `L = Iω = ${f2(v.inertia)} × (${f2(v.omega)}) = ${f2(l)} kg·m²/s`,
        `KE = ½Iω² = ${f2(rotationalKineticEnergy(v.inertia, v.omega))} J`,
      ];
    }
    case "torque-change": {
      const deltaL = angularMomentum(v.inertia, v.final) - angularMomentum(v.inertia, v.initial);
      const torque = torqueFromAngularVelocityChange(v.inertia, v.initial, v.final, v.time);
      return [
        `ΔL = I(ω₂−ω₁) = ${f2(v.inertia)} × (${f2(v.final)}−${f2(v.initial)}) = ${f2(deltaL)} kg·m²/s`,
        `τ = ΔL/Δt = ${f2(deltaL)} / ${f2(v.time)} = ${f2(torque)} N·m`,
      ];
    }
    case "conservation": {
      const state = skaterState(v.mass, v.distance, v.omega);
      const refI = 1.2 + 2 * v.mass * 0.7 ** 2;
      return [
        `I₁ = I₀ + 2md₁² = ${f2(refI)} kg·m²  (d₁ = 0.70 m)`,
        `I₂ = I₀ + 2md₂² = ${f2(state.inertia)} kg·m²  (d₂ = ${f2(v.distance)} m)`,
        `ω₂ = I₁ω₁/I₂ = (${f2(refI)} × ${f2(v.omega)}) / ${f2(state.inertia)} = ${f2(state.angularVelocity)} rad/s`,
        `L = Iω = ${f2(state.angularMomentum)} kg·m²/s  (constant)`,
      ];
    }
  }
}
