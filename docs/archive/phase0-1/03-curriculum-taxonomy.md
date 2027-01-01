# 03 — Curriculum Taxonomy & Backlog

## Hierarchy mapping

Blueprint tiers: **Class → Subject → Unit → Chapter → Topic → Subtopic → Simulation**

Mapped onto the contents PDF numbering (248 numbered headings):

| Tier | Source in contents PDF |
|---|---|
| Class / Subject | Grade 12 / Physics (fixed in V1) |
| Unit | UNIT ONE…FIVE (5 units) |
| Chapter | Ch.1–25 |
| Topic | Section `x.y` |
| Subtopic | Sub-subtopic `x.y.z`, **or** an `x.y` with no children |

A **leaf subtopic** (no numbered children) is one simulation: 186 total
(115 `x.y.z` + 71 childless `x.y`); 62 parent headings are navigation only.
Machine-readable form: [`../data/curriculum.yml`](../data/curriculum.yml)
(`simulation: true` = leaf). Slugs derive from titles; IDs use the textbook
numbering (`1.7.3`) for traceability.

## Backlog by unit (verified counts)

| Unit | Simulations |
|---|---|
| 1 Mechanics (Ch.1 Rotational 9 · Ch.2 Periodic 7 · Ch.3 Fluids 15) | 31 |
| 2 Heat & Thermodynamics (Ch.4 13 · Ch.5 7) | 20 |
| 3 Wave & Optics (Ch.6 5 · Ch.7 5 · Ch.8 9 · Ch.9 5 · Ch.10 5 · Ch.11 4 · Ch.12 5 · Ch.13 7) | 45 |
| 4 Electricity & Magnetism (Ch.14 9 · Ch.15 4 · Ch.16 8 · Ch.17 8 · Ch.18 11 · Ch.19 10) | 50 |
| 5 Modern Physics (Ch.20 4 · Ch.21 5 · Ch.22 6 · Ch.23 12 · Ch.24 7 · Ch.25 6) | 40 |
| **Total** | **186** |

## Sources & mapping workflow

- **Contents PDF** (`Physics Textbook - Contents.pdf`, 632 pp.) defines the
  numbered list above.
- **CDC textbook** (`neb-grade-12-physics-textbook .pdf`, 491 pp., First Ed.
  2025) is authoritative for formulas/definitions where the two differ.
- Before building a chapter: map each leaf to its CDC lesson/section, record
  `source_ref`, extract governing formulas and textbook constants (e.g.
  `g = 9.8 m/s²`), then build to the template spec (§04).
- Theory-only leaves (e.g. *Uses of Photoelectric Effect*, *Higgs Boson*,
  *Gorkha Earthquake 2015*, medical uses/hazards) get an interactive
  animation + formula explorer as their simulation — marked
  `renderer: animation` in the registry.
- **Validator:** the project owner personally reviews/approves each
  chapter's formulas and simulations against the CDC textbook before release.
