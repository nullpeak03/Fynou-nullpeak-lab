# FYNOU

**Interactive Scientific Simulation, Hypothesis Testing & Living Manuscript Ecosystem**

FYNOU is a curriculum-mapped interactive simulation platform for Nepal's NEB
Grade 12 Physics (V1), built so students can manipulate variables, observe
outcomes, and build intuition instead of memorising formulas — without needing
a physical laboratory.

- **V1 scope:** Grade 12 Physics complete — 5 units, 25 chapters,
  **186 simulations** (strictly 1 leaf subtopic = 1 simulation).
- **Style:** PhET-style — sliders/drag/toggles, live graphs and formulas,
  explore-first, minimal text.
- **Access:** free pilot, no login, English only, PWA with cache-on-visit
  offline support for low-end phones and modest connections.
- **Stack:** Next.js/TypeScript + Neon Postgres (taxonomy), static
  snapshot baked in for offline use. See `PLAN.md` (approved) and `docs/`.
- **Repo:** <https://github.com/nullpeak03/Fynou-nullpeak-lab>. Neon is created
  via MCP during Phase 0; Vercel is connected **after Unit 1 Chapter 1** completes.
- **Branding:** designed in Phase 0 from the blueprint's dark navy + cyan (no domain/assets yet).
- **License:** proprietary — all rights reserved.
- **Validation:** project owner personally validates formulas/sims against the CDC textbook per chapter.

## Documentation

| Doc | Contents |
|---|---|
| [`PLAN.md`](PLAN.md) | Approved detailed plan, milestones, risks |
| [`docs/01-product-vision-objectives.md`](docs/01-product-vision-objectives.md) | Vision, problem, stakeholders, objectives, scope |
| [`docs/02-architecture.md`](docs/02-architecture.md) | System design, Vercel + Neon, PWA/offline, data model |
| [`docs/03-curriculum-taxonomy.md`](docs/03-curriculum-taxonomy.md) | 6-tier taxonomy, sources, 186-simulation backlog |
| [`docs/04-simulation-template-spec.md`](docs/04-simulation-template-spec.md) | The PhET-style template every simulation must follow |
| [`docs/05-roadmap-and-milestones.md`](docs/05-roadmap-and-milestones.md) | Phases 0–7 (summary of `PLAN.md`) |
| [`data/curriculum.yml`](data/curriculum.yml) | Machine-readable taxonomy + all 186 simulation entries |
| [`docs/examples/guided-1.7.3.example.yml`](docs/examples/guided-1.7.3.example.yml) | Guided-mode authoring format (worked example) |
| [`.env.example`](.env.example) | Required environment variables (no secrets) |

## Sources (workspace root)

- `Physics Textbook - Contents.pdf` — contents of a 632-page textbook
  (5 units / 25 chapters); defines the numbered subtopic list.
- `neb-grade-12-physics-textbook .pdf` — CDC *Physics, Grade 12* (First
  Edition 2025, 491 pp.). **Authoritative for formulas/content** where the
  two differ. FYNOU uses original wording/visuals only (CDC copyright).

## Status

Phase 0 foundation complete; Phase 1 prototypes built (1.1.1 linear/angular
kinematics, 1.7.3 conservation of angular momentum in 3D) and **pending owner
review** before mass-producing the remaining Unit One simulations (Phase 2).
