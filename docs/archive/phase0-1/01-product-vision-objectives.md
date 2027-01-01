# 01 — Product Vision & Objectives

## Vision

Bridge theoretical study and hands-on experimentation for Nepali +2 students:
every NEB subtopic becomes a manipulable, curriculum-exact simulation, so
learners gain conceptual intuition without a physical laboratory. Over later
phases FYNOU expands to SEE/entrance/university levels and finally to a
hypothesis sandbox with living manuscripts (out of V1 scope).

## Problem

Students across Nepal memorise formulas, reactions, and mechanisms for board
and entrance exams despite limited access to equipped labs. Generic global
simulation repositories force learners to search manually, with no mapping to
their exact textbook chapter — large friction between reading and doing.

## Core value proposition

Organisation by the learner's exact syllabus (Class → Subject → Unit →
Chapter → Topic → Subtopic → Simulation) eliminates that friction: open the
chapter you are studying, manipulate the variables, and see the formula live.

## Stakeholders (from blueprint PDF)

| Group | Objective | Use |
|---|---|---|
| Students (V1 core) | Conceptual intuition; board/entrance performance | Navigate to exact subtopic, manipulate variables, test mastery |
| Teachers & lecturers (V1 core) | Demonstrate abstractions live without lab setups | Project in class (Presentation Mode), assign shareable simulation-state links as homework |
| Researchers & creators (later phases) | Test hypotheses; publish interactive manuscripts | Build/publish custom sims in Phase 4 sandbox |

## Objectives

### Product objectives (V1)

1. **Complete coverage:** all 5 units / 25 chapters of Grade 12 Physics,
   186 leaf subtopics, each with its own simulation — nothing in the
   contents list left unmapped.
2. **Conceptual intuition via manipulation:** PhET-style direct interaction
   (sliders, toggles, drag) with immediate visual + numerical feedback, so
   “what happens when X doubles?” is answered by doing, not reading.
3. **Formula transparency:** every simulation shows its governing equations
   with live substituted values (Formula Companion), traceable to the CDC
   textbook section.
4. **Guided learning:** a fully-authored Guided Experiment per simulation —
   step-by-step prompts and check questions aligned to NEB practicals/theory.
5. **Classroom-ready:** Presentation Mode (fullscreen, distraction-free) for
   smartboards/projectors, plus shareable state links for homework — no
   accounts, no tracking in V1.
6. **Low-barrier access:** free pilot, English UI, mobile-first PWA that
   works offline after first visit and on entry-level phones/modest data.

### Platform objectives (foundation for later phases)

7. A reusable simulation template + taxonomy data model (`data/curriculum.yml`
   → Neon) so Grades 11, SEE 8–10, entrance, and university content plug in
   without redesign.
8. A validated content pipeline: textbook section → formulas → simulation →
   acceptance checklist (§04), repeatable per chapter by a solo developer.

## Scope

**In V1:** Grade 12 Physics only; navigation tree; 186 simulations
(2D/3D/animation per §04 rendering rule); guided + presentation modes;
formula companion; shareable links; offline cache-on-visit; Vercel + Neon.

**Out of V1:** accounts/progress tracking, other grades/subjects, Nepali UI,
monetisation, researcher sandbox/living manuscripts, admin CMS authoring UI.

## Success criteria — APPROVED (owner, clarification round 3)

Working criteria locked; exact numeric targets (pilot cohort size, launch
date) are fixed during Phase 7 pilot planning: pilot cohort of real +2
students/teachers; per-simulation completion/feedback; teacher reuse of
Presentation Mode and share links; offline-after-first-visit reliability on
low-end devices.
