# 05 — Roadmap & Milestones

Canonical detail: [`../PLAN.md`](../PLAN.md) (approved). Summary:

| Phase | Deliverable | Exit criterion |
|---|---|---|
| 0 Foundation | Next.js/TS scaffold (repo: `nullpeak03/Fynou-nullpeak-lab`); Neon created via MCP + schema + Unit One seed from `data/curriculum.yml`; PWA cache-on-visit shell; navigation UI; template v1 (controls, KaTeX, guided player, presentation mode, share links); branding from blueprint navy/cyan | Empty-template sim runs online + offline with share link |
| 1 Prototypes | `1.1.1` linear↔angular kinematics (Canvas 2D disc) and `1.7.3` conservation of angular momentum (Three.js rotating chair with weights, CDC Fig. 1.14) — **built, owner review pending** | **Owner review**; template frozen; **Vercel connected after Unit 1 Chapter 1 completes** (Phase 2) |
| 2 Unit One (31) | Rotational → Periodic → Fluids, textbook-validated per sim | All 31 pass §04 checklist; deployed per chapter |
| 3 Unit Two (20) | First/Second Law, P–V processes, engines/refrigerators | Same checklist |
| 4 Unit Three (45) | Waves, pipes/strings, interference, diffraction, polarisation | Same checklist |
| 5 Unit Four (50) | Circuits, thermoelectricity, magnetism, induction, AC/LCR | Same checklist |
| 6 Unit Five (40) | Electrons, photons, semiconductors, quantisation, radioactivity, recent trends | Same checklist |
| 7 Pilot hardening | Offline/low-end-phone/projector tests; free pilot release | Pilot-ready build |

Later phases (blueprint, not V1): Phase 2 SEE 8–10 + IOE/CEE entrance;
Phase 3 university labs; Phase 4 hypothesis sandbox & living manuscripts.

Top risks: 186 fully-authored guided scripts (solo throughput) — mitigated
by the single template; Three.js weight on low-end devices — lazy-load +
2D default; contents-PDF vs CDC-textbook structure drift — map per chapter
before building it.

---

## Update (2027-01-02, Chapter 1 review Round 2)

The shipped Chapter 1 simulations are **animated SVG 2D** and this is the
canonical MVP rendering choice for low-end phones and modest bandwidth.
The earlier plan for a Three.js rotating-chair (1.7.3) is **deferred** as an
optional future toggle; it is not required for Template v1 freeze. KaTeX was
adopted for the Formula Companion. The current authoritative plan is
`docs/06-enhancement-plan.md`.
