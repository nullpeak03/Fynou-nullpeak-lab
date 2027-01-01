/**
 * Relationship-curve models for the reusable LiveGraph.
 * These are parameter curves (not playback traces): the marker shows the
 * current control value, so learners see how output varies across the range.
 */
import type { Simulation } from "./simulations";
import {
  angularAcceleration,
  angularMomentum,
  centripetalAcceleration,
  linearVelocity,
  radiusOfGyration,
  rotationalKineticEnergy,
  rodMomentOfInertia,
  rotationalWork,
  skaterState,
} from "./rotationalPhysics";

type Values = Record<string, number>;

export interface GraphPoint {
  x: number;
  y: number;
}

export interface GraphModel {
  title: string;
  xLabel: string;
  yLabel: string;
  points: GraphPoint[];
  marker: GraphPoint;
  /** Optional fixed domains; otherwise derived from points + marker. */
  xDomain?: [number, number];
  yDomain?: [number, number];
}

const sample = (min: number, max: number, n: number, fn: (x: number) => number): GraphPoint[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / n;
    return { x, y: fn(x) };
  });

export function getGraph(type: Simulation["type"], v: Values): GraphModel | null {
  switch (type) {
    case "kinematics": {
      const w = v.mode === 1 ? v.omega + v.alpha * v.duration : v.omega;
      const points = sample(0.1, 2, 40, (r) => linearVelocity(r, w));
      return {
        title: "Linear speed vs radius (fixed ω)",
        xLabel: "r (m)",
        yLabel: "v (m/s)",
        points,
        marker: { x: v.radius, y: linearVelocity(v.radius, w) },
      };
    }
    case "energy": {
      const points = sample(0, 20, 50, (w) => rotationalKineticEnergy(v.inertia, w));
      return {
        title: "Rotational KE vs angular speed",
        xLabel: "ω (rad/s)",
        yLabel: "KE (J)",
        points,
        marker: { x: v.omega, y: rotationalKineticEnergy(v.inertia, v.omega) },
        yDomain: [0, Math.max(...points.map((p) => p.y)) * 1.05],
      };
    }
    case "gyration": {
      const points = sample(0.01, 10, 40, (i) => radiusOfGyration(i, v.mass));
      return {
        title: "Radius of gyration vs inertia",
        xLabel: "I (kg·m²)",
        yLabel: "K (m)",
        points,
        marker: { x: v.inertia, y: radiusOfGyration(v.inertia, v.mass) },
      };
    }
    case "rod": {
      const end = v.axis > 0.5;
      const points = sample(0.5, 5, 40, (l) => rodMomentOfInertia(v.mass, l, end ? "end" : "centre"));
      return {
        title: end ? "End-axis inertia vs rod length" : "Centre-axis inertia vs rod length",
        xLabel: "L (m)",
        yLabel: "I (kg·m²)",
        points,
        marker: { x: v.length, y: rodMomentOfInertia(v.mass, v.length, end ? "end" : "centre") },
        yDomain: [0, Math.max(...points.map((p) => p.y)) * 1.05],
      };
    }
    case "torque": {
      const alpha = angularAcceleration(v.torque, v.inertia);
      const tMax = Math.max(v.time, 0.1);
      const points = sample(0, tMax, 30, (t) => alpha * t);
      return {
        title: "Angular velocity build-up, ω(t) = αt",
        xLabel: "t (s)",
        yLabel: "ω (rad/s)",
        points,
        marker: { x: tMax, y: alpha * tMax },
        yDomain: [0, Math.max(...points.map((p) => p.y), 0.01) * 1.1],
      };
    }
    case "power": {
      const points = sample(0, 720, 48, (deg) => rotationalWork(v.torque, (deg * Math.PI) / 180));
      return {
        title: "Work done vs angular displacement",
        xLabel: "θ (degrees)",
        yLabel: "W (J)",
        points,
        marker: { x: v.angle, y: rotationalWork(v.torque, (v.angle * Math.PI) / 180) },
        yDomain: [0, Math.max(...points.map((p) => p.y)) * 1.05],
      };
    }
    case "momentum": {
      const points = sample(-20, 20, 40, (w) => angularMomentum(v.inertia, w));
      return {
        title: "Angular momentum vs angular velocity",
        xLabel: "ω (rad/s)",
        yLabel: "L (kg·m²/s)",
        points,
        marker: { x: v.omega, y: angularMomentum(v.inertia, v.omega) },
      };
    }
    case "torque-change": {
      const tMax = Math.max(v.time, 0.1);
      const points = sample(0, tMax, 30, (t) => v.initial + ((v.final - v.initial) * t) / tMax);
      return {
        title: "Linear ω change under constant torque",
        xLabel: "t (s)",
        yLabel: "ω (rad/s)",
        points,
        marker: { x: tMax, y: v.final },
      };
    }
    case "conservation": {
      const ref = skaterState(v.mass, 0.7, v.omega);
      const points = sample(0.2, 0.7, 40, (d) => skaterState(v.mass, d, v.omega).angularVelocity);
      return {
        title: "Spin rate vs weight distance (L constant)",
        xLabel: "d (m)",
        yLabel: "ω (rad/s)",
        points,
        marker: { x: v.distance, y: ref.angularMomentum / skaterState(v.mass, v.distance, v.omega).inertia },
      };
    }
    default:
      return null;
  }
}

// Re-exported for components that only need the acceleration helper type path.
export { centripetalAcceleration };
