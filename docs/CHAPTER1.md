# Chapter 1 — Rotational Dynamics: completion record

Status: **Complete for the Chapter 1 quality bar** (9/9 leaf subtopics), pending owner review.
Date: 2027-01-01.
Authoritative source: CDC *Physics, Grade 12* (First Edition 2025, 491 pp.). Printed page numbers are cited; in the PDF file the page index is printed + 4.

## 1. Coverage — all 9 Chapter 1 leaf subtopics

| Subtopic | Simulation route (`/simulations/<id>`) | Renderer | Textbook basis |
|---|---|---|---|
| 1.1.1 Relation between linear and angular kinematics | `1.1.1` | Animated SVG disc + vectors | Analogical table, printed p.18; `a = αL` example p.10 |
| 1.2 Kinetic energy of rotation | `1.2` | SVG flywheel + energy bar | Printed p.8; `W = ½Iω²` p.12 |
| 1.3.1 Radius of gyration | `1.3.1` | SVG equivalent ring/masses | Printed pp.4–5 |
| 1.4.1 Moment of inertia of a thin uniform rod | `1.4.1` | SVG rod, centre/end pivot | Printed pp.6–7 |
| 1.5 Torque and angular acceleration | `1.5` | SVG wheel + force vector + timed trial | Printed pp.9–10 |
| 1.6 Work and power in rotational motion | `1.6` | SVG wheel + angle/work progress | Printed pp.11–13 |
| 1.7.1 Relation between angular momentum and I | `1.7.1` | SVG point mass + L direction | Printed p.13 |
| 1.7.2 Relation between angular momentum and torque | `1.7.2` | SVG flywheel + ΔL trial | Printed p.15 |
| 1.7.3 Conservation of angular momentum | `1.7.3` | SVG chair-with-weights (Fig. 1.14) | Printed pp.15–17; Ex.21 p.23 |

The 9 entries are the exact Chapter 1 leaf nodes of `data/curriculum.yml`
(which holds all **186** Grade 12 leaf subtopics across 25 chapters).

## 2. Feature checklist against `docs/archive/phase0-1/04-simulation-template-spec.md`

- [x] PhET-style direct controls (sliders, keyboard operable, value readouts)
- [x] Immediate visual feedback with animated SVG stage (rAF, pauses when tab hidden)
- [x] Live numeric readouts with units and explanatory detail
- [x] **Formula Companion** — static governing equation + **live value-substituted lines** (`src/lib/liveFormula.ts`)
- [x] **Fully authored Guided Mode** — 3 prompts per simulation (27) **and 3 MCQ checks per simulation (27)** with explanations (`src/lib/guidedChecks.ts`)
- [x] **Presentation Mode** — fullscreen API with class-based fallback; hides controls/guided panels and enlarges the stage
- [x] Shareable state links — all non-default parameters encoded in the URL query
- [x] Play/Pause/Reset; timed trials (torque, work/power, ΔL) with replay
- [x] `prefers-reduced-motion` support with step-by-step advance
- [x] **Offline** — cache-on-visit service worker (`public/sw.js`, registered in production)
- [x] Textbook `sourceRef` shown in every simulation's control panel
- [x] Physics extracted into pure module `src/lib/rotationalPhysics.ts`
- [x] **Unit tests** — `tests/rotationalPhysics.test.ts` (8 tests, all passing) via `npm run test:physics`
- [ ] KaTeX typesetting — intentionally not re-added in the lightweight rebuild; formulas use Unicode + monospace live substitution. Re-add if rich fractions/vectors are wanted.
- [ ] Three.js 3D — Chapter 1 is served by clear animated SVG (the adopted rebuild direction). Reconsider only where depth is pedagogically essential.
- [ ] Neon at runtime — taxonomy is currently the static `src/lib/simulations.ts` registry; Neon remains seeded (280 nodes / 186 sims) for the future taxonomy API.

## 3. Validation

- `npm run typecheck` — clean.
- `npm run test:physics` — 8/8 passing (kinematics, energy, gyration, rod, torque, work/power, angular momentum, skater conservation).
- `npm run build` — all 9 `/simulations/[id]` pages statically generated.
- Worked-value cross-checks include: `v = 0.5 × 4 = 2.00 m/s`, `a_c = 8.00 m/s²`;
  rod `I = 3 × 1.3² / 12 = 0.4225` and `/3 = 1.69 kg·m²`;
  torque `α = 12 rad/s²`, `aₜ = 14.4 m/s²`;
  skater `I₁ = 3.16 → I₂ = 1.36 kg·m²`, `ω 4 → ≈9.29 rad/s`, L constant.

## 4. Architecture note (pivot)

The initial Phase 0/1 implementation (Next + Three.js + KaTeX + pg + PWA shell,
186 dynamic routes) was replaced on `origin/main` by commit `2c963f7`
(“Rebuild FYNOU as PhET-inspired Chapter One lab”) with a dependency-light
React + SVG lab. The audit branch (`85c887f`) added the physics module, tests,
and authored prompts. Owner decision (2027-01-01): **adopt the lightweight line
as authoritative** and close the spec gaps on it. The earlier planning set is
preserved under `docs/archive/phase0-1/`; the taxonomy/DB assets were restored
to `data/`, `db/`, and `scripts/`.

## 5. Next

Owner review of the 9 simulations in the browser (`npm run dev`). After
approval: connect Vercel (deferred until Chapter 1 completion), then start
Chapter 2 (Periodic Motion, 7 sims) using the same registry + check + test pattern.
