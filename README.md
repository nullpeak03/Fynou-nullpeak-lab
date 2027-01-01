# FYNOU

**Interactive Grade 12 Physics experiments mapped to the NEB/CDC curriculum (Nepal).**

FYNOU turns textbook subtopics into PhET-style experiments: drag a slider, watch
the physics respond, read the live-substituted formula, and answer a guided
check — no login required.

## Current status

- **Chapter 1 — Rotational Dynamics: 9/9 simulations complete** (all Chapter 1 leaf subtopics).
- 186 Grade 12 Physics subtopics are catalogued in [`data/curriculum.yml`](data/curriculum.yml) (5 units, 25 chapters); later chapters are built unit by unit.
- Chapter 1 completion record, validation values, and textbook references: [`docs/CHAPTER1.md`](docs/CHAPTER1.md).
- The initial Phase 0/1 plan and architecture are archived under [`docs/archive/phase0-1/`](docs/archive/phase0-1/).

## Tech stack

- **Next.js 15 (App Router) + React 19 + TypeScript**
- Dependency-light **animated SVG** stages (no runtime 3D/math libraries in the current line)
- Pure physics module [`src/lib/rotationalPhysics.ts`](src/lib/rotationalPhysics.ts) with Node test runner unit tests
- PWA service worker (cache-on-visit, production only)
- Curriculum taxonomy in YAML + **Neon Postgres** seed (`db/schema.sql`, `scripts/seed.mjs`); the app currently reads the static registry `src/lib/simulations.ts`

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Other commands:

```bash
npm run typecheck    # tsc --noEmit
npm run test:physics # 8 physics unit tests (compiles to a temp dir)
npm run build        # statically generates the 9 /simulations/[id] pages
npm start            # production server (enables service worker registration)
```

Open `http://localhost:3000/simulations` or start at `/simulations/1.1.1`.

## Per-simulation features

Live controls · animated SVG stage with vectors · measured readouts · live
formula substitution · real-time relationship graphs · textbook presets and
worked-example derivations · 3 authored guided prompts + 3 MCQ checks with
progress dots/completion · Presentation Mode with an in-mode control dock ·
shareable state URLs · Play/Pause/Reset · timed trials · reduced-motion step
mode · offline revisit after first load · textbook source reference.
Responsive mobile navigation, per-simulation SEO/Open Graph metadata,
sitemap/robots, PWA icons, and security headers are included.

## Data & database

`data/curriculum.yml` is generated from the contents PDF and verified to contain
186 leaf simulations. The Neon project `fynou-nullpeak-lab` is seeded with 280
curriculum nodes and 186 simulation rows. To re-seed, set `DATABASE_URL` in
`.env.local` and run the seed script (it needs the optional `pg` and `js-yaml`
packages). `.env.local` and the copyrighted CDC PDFs are git-ignored.

## Repository

<https://github.com/nullpeak03/Fynou-nullpeak-lab>

**License:** proprietary — all rights reserved.
