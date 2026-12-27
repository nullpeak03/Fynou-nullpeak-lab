# FYNOU — Detailed Plan: Grade 12 Physics V1

Status: Planning (awaiting approval before execution)
Sources: `Physics Textbook - Contents.pdf` (10 pp., 5 units / 25 chapters) ·
`neb-grade-12-physics-textbook .pdf` (CDC, *Physics Grade 12*, 1st Ed. 2025, 491 pp.)

## 1. Frozen decisions (from clarification rounds)

| Decision | Value |
|---|---|
| V1 scope | Grade 12 Physics, **all 5 units / 25 chapters, complete** |
| Granularity | **Strict 1 leaf subtopic = 1 simulation** (186 total, see §3) |
| Style | PhET-style: drag/slide/toggle, live feedback, minimal text, explore-first |
| Rendering | 3D (Three.js) only where it teaches better; 2D Canvas/SVG for circuits, graphs, optics |
| Theory-only subtopics | Interactive animation + formula explorer counts as its simulation |
| Guided Mode | Fully authored, step-by-step, per simulation |
| Presentation Mode | Fullscreen, distraction-free classroom view on every simulation |
| Formula Companion | Side-by-side equations + live computed values, updated per control |
| Accounts | None in V1 (no login). Teacher homework = shareable state links only |
| Language | English only |
| Offline | PWA, cache-on-visit (Service Worker) |
| Hosting / DB | Vercel (hosting, connected after Unit 1 Ch.1) + Neon Postgres (taxonomy, created via MCP in Phase 0); repo `github.com/nullpeak03/Fynou-nullpeak-lab` |
| Stack | No prior preference → §4 recommendation |
| Content build | Dev-built from reusable templates; validated against CDC textbook |
| Team | Solo dev, delivered unit-by-unit (Unit One first) |
| Branding | Dark navy + cyan from blueprint PDF, mobile-first |
| Monetization | Free pilot; decided after validation |

Out of scope for V1: Grade 11 and other subjects, SEE/entrance/university phases,
researcher sandbox / living manuscripts, accounts, progress tracking, Nepali UI.

## 2. Source authority & copyright rule

- **CDC textbook wins** where it differs from the older 632-page contents PDF
  (pagination/structure). Planning maps each contents leaf heading to the
  matching textbook lesson/section before that simulation is built.
- Formulas and facts are taken from the textbook; all explanations, guided
  prompts, and visuals are **original** — no verbatim text or copied figures
  (CDC reserves reproduction rights).

## 3. Simulation backlog (186 leaf subtopics, verified by parsing the contents PDF)

| Unit | Chapters | Simulations |
|---|---|---|
| 1 Mechanics | Ch1 Rotational (9), Ch2 Periodic (7), Ch3 Fluids (15) | **31** |
| 2 Heat & Thermodynamics | Ch4 First Law (13), Ch5 Second Law (7) | **20** |
| 3 Wave & Optics | Ch6 (5), Ch7 (5), Ch8 (9), Ch9 (5), Ch10 (5), Ch11 (4), Ch12 (5), Ch13 (7) | **45** |
| 4 Electricity & Magnetism | Ch14 (9), Ch15 (4), Ch16 (8), Ch17 (8), Ch18 (11), Ch19 (10) | **50** |
| 5 Modern Physics | Ch20 (4), Ch21 (5), Ch22 (6), Ch23 (12), Ch24 (7), Ch25 (6) | **40** |
| **Total** | **25 chapters** | **186** |

Delivery order: Unit 1 → 2 → 3 → 4 → 5 (reorder later units only by explicit
decision). “Complete” is the end state; each unit ships deployable on its own.

## 4. Architecture

- **App:** Next.js (TypeScript), developed locally/GitHub first and hosted
  on Vercel after Unit 1 Ch.1 completes — SSR/SEO for taxonomy pages and
  shareable links; every simulation is a lazily-loaded client component
  (code-split per simulation, which is what makes cache-on-visit cheap).
  Three.js is imported only by 3D simulations.
- **Neon Postgres:** curriculum taxonomy + simulation registry (source of
  truth for navigation/admin). A **static snapshot of the taxonomy is baked
  into the build** so navigation and previously-visited simulations work
  fully offline; Neon updates flow in at deploy/refresh time. Simulations
  never block on a live DB call.
- **PWA/offline:** Service Worker; app shell precached, each simulation
  bundle cached on first visit, then available offline.
- **Routes:** `/{class}/{subject}/{unit}/{chapter}/{subtopic}` slugs from
  taxonomy IDs, e.g. `/grade-12/physics/mechanics/rotational-dynamics/angular-momentum-conservation`.
  Simulation state (parameter values) encoded in the URL query → shareable
  links for teachers, no account needed.
- **Data model (Neon):**
  - `curriculum_nodes(id, parent_id, level[class|subject|unit|chapter|topic|subtopic], slug, title, sort_order, source_ref)` — `source_ref` = CDC textbook section/page for validation traceability.
  - `simulations(id, node_id, component_key, renderer[canvas2d|svg|three|animation], version)`
  - Guided steps, formulas, and parameter schemas live **in code next to each
    simulation component** (typed, versioned with the component), mirrored
    by metadata in `simulations` — not authored through a DB admin in V1.

## 5. Simulation template (the PhET-style contract — every sim must satisfy it)

Zones: (1) Stage — Canvas 2D / SVG / Three.js / animation; (2) Controls —
sliders, numeric inputs, toggles, drag-on-canvas where natural;
(3) Live readouts + real-time graph where meaningful; (4) Formula Companion —
governing equations (KaTeX) with values substituted live; (5) Guided Panel —
authored steps (“Now double ω — what happens to KE?”) with check questions;
(6) Toolbar — play/pause, slow-motion, reset, ghost-trail/compare where
applicable, Presentation Mode, Copy share link.

Each simulation declares a typed contract:
`params[{key,label,unit,min,max,step,default}]`, `derive(params) → outputs`,
`render(state,time)`. The shared shell provides controls, formula panel,
guided player, presentation mode, share-link encoding, and offline caching —
so a new simulation is “stage + physics + guided script”, nothing else.

**Per-simulation acceptance checklist:** values cross-checked vs. textbook
worked examples; SI units; edge cases (zero/divide-by-zero/clamps); touch +
mouse + keyboard; works offline after first visit; share link reproduces
state; guided checks answerable from the stage; readable on entry-level
phone screen; `source_ref` recorded.

## 6. Rendering rule (decided: 3D where it teaches better)

- **Three.js:** rigid-body rotation, torque, fields in 3D, molecular/orbital
  and apparatus geometry where depth adds understanding.
- **Canvas 2D:** waves, oscillations, fluids/flow, ray diagrams, graphs.
- **SVG:** circuits (Kirchhoff, LCR phasors), optics geometry, logic gates.
- **Animation + formula explorer:** theory-only topics (e.g. Higgs boson,
  nanotechnology, earthquake waves, uses/hazards subtopics).

## 7. Milestones

- **Phase 0 — Foundation:** repo scaffold (Next.js/TS; local/GitHub first —
  Vercel connected only after Unit 1 Ch.1, per owner decision), Neon created
  via MCP + schema + seed Unit One taxonomy, PWA cache-on-visit shell,
  navigation-tree UI, branding (navy/cyan), simulation template v1
  (controls, KaTeX formulas, guided player, presentation mode, share links).
  License: proprietary. Validator: project owner, per chapter.
- **Phase 1 — Prototype proofs (Unit One, Ch.1):** build the template around
  `1.1.1 Relation between linear and angular kinematics` (3D rigid body),
  then `1.7.3 Conservation of angular momentum` (ice-skater arms-in/out —
  the textbook's own flagship example). Template is frozen after these two.
- **Phase 2 — Unit One complete (31 sims):** Rotational → Periodic → Fluids,
  per-sim textbook validation, deploy per chapter.
- **Phase 3 — Unit Two (20):** thermodynamic processes on P–V diagrams,
  engines/refrigerators.
- **Phase 4 — Unit Three (45):** waves, pipes/strings, interference,
  diffraction, polarisation (2D/SVG-heavy).
- **Phase 5 — Unit Four (50):** circuits, magnetism, induction, AC/LCR
  (SVG-heavy; arm/phasor interactivity).
- **Phase 6 — Unit Five (40):** electrons, photoelectric effect, Bohr atom
  (3D), semiconductors, radioactivity, recent trends.
- **Phase 7 — Pilot hardening:** offline reload tests, low-end phone
  performance pass, classroom-mode projector check, free-pilot release.

## 8. Risks & mitigations

- **186 fully-authored sims, solo dev** — largest cost is guided scripts, not
  rendering. Mitigation: one template, textbook activities adapted as guided
  steps, strict unit-by-unit shipping.
- **Three.js weight vs. low-end/offline goal** — lazy-load only for 3D sims;
  per-sim bundle budget; 2D default.
- **Contents PDF ≠ CDC textbook structure** — map headings to textbook
  sections per chapter before building that chapter (Phase 0/2 task).
- **Copyright** — original wording/visuals only (§2).

## 9. Next step

On approval: execute **Phase 0**, then the two Phase 1 prototype simulations
for review before mass-producing the remaining 184.
