/**
 * Phase 0 template demo definitions.
 * Real per-simulation definitions (Phase 1+) follow this shape — see
 * docs/04-simulation-template-spec.md. "1.1.1" here is ONLY the
 * empty-template proof (rotating point), replaced by the real
 * linear/angular kinematics simulation in Phase 1.
 */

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
  params: ParamDef[];
  outputs: (p: Record<string, number>) => OutputValue[];
  latex: (p: Record<string, number>, o: OutputValue[]) => string;
  guided: GuidedStep[];
}

export const DEMO_DEFS: Record<string, SimulationDef> = {
  "1.1.1": {
    params: [
      { key: "radius_m", label: "Radius r", unit: "m", min: 0.1, max: 2, step: 0.05, default: 0.5 },
      { key: "omega_rad_s", label: "Angular velocity ω", unit: "rad/s", min: 0, max: 20, step: 0.1, default: 4 },
    ],
    outputs: (p) => [
      { label: "Linear velocity v = rω", value: p.radius_m * p.omega_rad_s, unit: "m/s", digits: 2 },
      { label: "Revolutions per second", value: p.omega_rad_s / (2 * Math.PI), unit: "rev/s", digits: 2 },
    ],
    latex: (p, o) =>
      `v = r\\omega = ${p.radius_m.toFixed(2)}\\,\\text{m} \\times ${p.omega_rad_s.toFixed(1)}\\,\\text{rad/s} = ${o[0].value.toFixed(2)}\\,\\text{m/s}`,
    guided: [
      {
        prompt: "Template demo: spin the point, then double ω. What happens to v?",
        hint: "v grows in direct proportion to ω at fixed r.",
        check: {
          question: "Doubling ω (r fixed) does what to v?",
          options: ["Halves v", "Doubles v", "No change"],
          answerIndex: 1,
        },
      },
      {
        prompt: "Reset, then double r while keeping ω fixed.",
        check: {
          question: "Doubling r (ω fixed) does what to v?",
          options: ["Doubles v", "Halves v", "No change"],
          answerIndex: 0,
        },
      },
    ],
  },
};
