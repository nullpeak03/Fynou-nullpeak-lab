export type Simulation = {
  id: string;
  title: string;
  summary: string;
  slug: string;
  type: "kinematics" | "energy" | "gyration" | "rod" | "torque" | "power" | "momentum" | "torque-change" | "conservation";
  formula: string;
  /** CDC Grade 12 Physics textbook basis (printed page; PDF page = printed + 4). */
  sourceRef: string;
};

export const CHAPTER_ONE: Simulation[] = [
  {
    id: "1.1.1",
    title: "Linear and angular kinematics",
    summary: "Relate radius and angular velocity to linear velocity and acceleration.",
    slug: "linear-angular-kinematics",
    type: "kinematics",
    formula: "v = rω  ·  a = rω²",
    sourceRef: "CDC Physics Grade 12, “Analogical relation between linear and angular kinematics” table, printed p.18 (PDF p.22); a = αL worked example, printed p.10 (PDF p.14).",
  },
  {
    id: "1.2",
    title: "Rotational kinetic energy",
    summary: "Explore how moment of inertia and angular velocity determine rotational energy.",
    slug: "rotational-kinetic-energy",
    type: "energy",
    formula: "KE = ½Iω²",
    sourceRef: "CDC Physics Grade 12, “Rotational Kinetic Energy of a Rigid Body”, printed p.8 (PDF p.12); W = ½Iω², printed p.12 (PDF p.16).",
  },
  {
    id: "1.3.1",
    title: "Radius of gyration",
    summary: "Move mass and compare effective rotation radius.",
    slug: "radius-of-gyration",
    type: "gyration",
    formula: "K = √(I/M)",
    sourceRef: "CDC Physics Grade 12, “Radius of Gyration” (I = MK²), printed pp.4–5 (PDF pp.8–9).",
  },
  {
    id: "1.4.1",
    title: "Moment of inertia of a rod",
    summary: "Compare a uniform rod rotating about its centre and end.",
    slug: "uniform-rod-inertia",
    type: "rod",
    formula: "I = ML²/12  ·  I = ML²/3",
    sourceRef: "CDC Physics Grade 12, uniform rod about its centre I = ML²/12, printed p.6 (PDF p.10); about one end I = ML²/3, printed p.7 (PDF p.11).",
  },
  {
    id: "1.5",
    title: "Torque and angular acceleration",
    summary: "Apply torque and observe changes in angular acceleration.",
    slug: "torque-angular-acceleration",
    type: "torque",
    formula: "τ = Iα",
    sourceRef: "CDC Physics Grade 12, “Torque and Angular Acceleration of a Rigid Body”, printed pp.9–10 (PDF pp.13–14); worked τ = 11.76 N·m, α = 12.25 rad/s², a = 14.7 m/s².",
  },
  {
    id: "1.6",
    title: "Work and power in rotation",
    summary: "Turn a wheel through an angle and calculate work and power.",
    slug: "rotational-work-power",
    type: "power",
    formula: "W = τθ  ·  P = τω",
    sourceRef: "CDC Physics Grade 12, “Work and Power in Rotational Motion”, printed pp.11–13 (PDF pp.15–17).",
  },
  {
    id: "1.7.1",
    title: "Angular momentum and inertia",
    summary: "Discover how inertia and angular velocity form angular momentum.",
    slug: "angular-momentum-inertia",
    type: "momentum",
    formula: "L = Iω",
    sourceRef: "CDC Physics Grade 12, “Angular Momentum” (L = Iω, right-hand rule), printed p.13 (PDF p.17).",
  },
  {
    id: "1.7.2",
    title: "Angular momentum and torque",
    summary: "Change angular momentum over time and see the average torque.",
    slug: "angular-momentum-torque",
    type: "torque-change",
    formula: "τ = ΔL/Δt",
    sourceRef: "CDC Physics Grade 12, τ = dL/dt = d(Iω)/dt, printed p.15 (PDF p.19).",
  },
  {
    id: "1.7.3",
    title: "Conservation of angular momentum",
    summary: "Move the weights inward and observe angular momentum remain constant.",
    slug: "conservation-angular-momentum",
    type: "conservation",
    formula: "I₁ω₁ = I₂ω₂",
    sourceRef: "CDC Physics Grade 12, conservation of angular momentum and chair-with-weights Fig. 1.14, printed pp.15–17 (PDF pp.19–21); worked check I 3→1.5 kg·m² gives ω 4→8 rad/s, Ex.21 printed p.23 (PDF p.27).",
  },
];
