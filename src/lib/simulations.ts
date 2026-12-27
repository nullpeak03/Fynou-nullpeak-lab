export type Simulation = {
  id: string;
  title: string;
  summary: string;
  slug: string;
  type: "kinematics" | "energy" | "gyration" | "rod" | "torque" | "power" | "momentum" | "torque-change" | "conservation";
  formula: string;
};

export const CHAPTER_ONE: Simulation[] = [
  { id: "1.1.1", title: "Linear and angular kinematics", summary: "Relate radius and angular velocity to linear velocity and acceleration.", slug: "linear-angular-kinematics", type: "kinematics", formula: "v = rω  ·  a = rω²" },
  { id: "1.2", title: "Rotational kinetic energy", summary: "Explore how moment of inertia and angular velocity determine rotational energy.", slug: "rotational-kinetic-energy", type: "energy", formula: "KE = ½Iω²" },
  { id: "1.3.1", title: "Radius of gyration", summary: "Move mass and compare effective rotation radius.", slug: "radius-of-gyration", type: "gyration", formula: "K = √(I/M)" },
  { id: "1.4.1", title: "Moment of inertia of a rod", summary: "Compare a uniform rod rotating about its centre and end.", slug: "uniform-rod-inertia", type: "rod", formula: "I = ML²/12  ·  I = ML²/3" },
  { id: "1.5", title: "Torque and angular acceleration", summary: "Apply torque and observe changes in angular acceleration.", slug: "torque-angular-acceleration", type: "torque", formula: "τ = Iα" },
  { id: "1.6", title: "Work and power in rotation", summary: "Turn a wheel through an angle and calculate work and power.", slug: "rotational-work-power", type: "power", formula: "W = τθ  ·  P = τω" },
  { id: "1.7.1", title: "Angular momentum and inertia", summary: "Discover how inertia and angular velocity form angular momentum.", slug: "angular-momentum-inertia", type: "momentum", formula: "L = Iω" },
  { id: "1.7.2", title: "Angular momentum and torque", summary: "Change angular momentum over time and see the average torque.", slug: "angular-momentum-torque", type: "torque-change", formula: "τ = ΔL/Δt" },
  { id: "1.7.3", title: "Conservation of angular momentum", summary: "Move the weights inward and observe angular momentum remain constant.", slug: "conservation-angular-momentum", type: "conservation", formula: "I₁ω₁ = I₂ω₂" },
];
