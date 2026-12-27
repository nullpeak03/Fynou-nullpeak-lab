# 02 — System Architecture

Layers (blueprint §4.3, made concrete for the approved stack):

```
Browser (PWA, offline-capable)
  ├─ App shell (Next.js, SSR taxonomy pages + client simulation runner)
  ├─ Simulation bundles (code-split per subtopic; Three.js lazy)
  └─ Service Worker (app shell precached; sim bundles cache-on-visit)
        ▲ deploy                    ▲ taxonomy snapshot (build-time)
  Vercel (hosting/CDN)        Neon Postgres (taxonomy source of truth)
```

## Decisions (ADR summary)

- **ADR-001 Stack/hosting:** Next.js + TypeScript; Neon Postgres for
  curriculum taxonomy. Repo: `github.com/nullpeak03/Fynou-nullpeak-lab`.
  **Sequence (owner-decided):** Neon project created via MCP in Phase 0;
  local/GitHub development first; **Vercel connected after Unit 1 Chapter 1
  completes.** (Hosting vendor owner-selected; stack delegated.)
- **ADR-002 Offline-first taxonomy:** Neon is the source of truth, but a
  static snapshot is baked into each build. Navigation and visited
  simulations never depend on a live DB call — required by the offline +
  low-bandwidth goal. DB updates land at deploy/refresh.
- **ADR-003 Per-simulation code-splitting:** each simulation is a lazily
  loaded client component. This keeps first load light, makes
  cache-on-visit granular, and confines Three.js weight to 3D sims.
- **ADR-004 Textbook authority:** CDC textbook wins over the older contents
  PDF; every subtopic carries a `source_ref` (textbook section) for
  validation. Original wording/visuals only (copyright).

## Routing & share links

Canonical path follows the 6-tier hierarchy with slugs, e.g.
`/grade-12/physics/mechanics/rotational-dynamics/angular-momentum-conservation`.
Simulation parameter state is encoded in the URL query (non-default values
only), so a teacher's “try exactly this” homework link restores the precise
state with no account and no server state.

## Data model (Neon)

- `curriculum_nodes(id, parent_id, level, slug, title, sort_order, source_ref)`
  — levels: class, subject, unit, chapter, topic, subtopic. Seeded from
  `data/curriculum.yml`.
- `simulations(id, node_id, component_key, renderer, version)`
  — renderer ∈ canvas2d | svg | three | animation.
- Guided steps, formulas, and parameter schemas live in typed code beside
  each simulation component (versioned with it); the DB mirrors registry
  metadata only. No authoring CMS in V1.

## Rendering & performance

HTML5 Canvas 2D / SVG (+ D3-style graphs where useful) for circuits, graphs,
and optics; WebGL/Three.js only where 3D teaches better; animation +
formula-explorer for theory-only subtopics. Client-side computation targets
smooth interactive frame rates on entry-level phones; heavy bundles load
on demand per simulation.

## Privacy & operations

No accounts in V1 ⇒ no student personal data collected; share links carry
only simulation parameters. Analytics, if added at pilot, must be
privacy-minimal (minors). Environment variables: see `.env.example`
(`DATABASE_URL` for Neon; site URL). Secrets live only in Vercel env config.
