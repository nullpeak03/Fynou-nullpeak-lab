# 04 — Simulation Template Spec (PhET-Style)

Every one of the 186 simulations is built on this single template. A new
simulation = stage visuals + physics (`derive`) + guided script. Controls,
formula rendering, guided player, presentation mode, share links, and
offline caching come from the shared shell.

## Zones

1. **Stage** — Canvas 2D, SVG, Three.js, or animation (rendering rule below).
2. **Controls** — sliders + numeric inputs, toggles, drag-on-canvas where
   natural; touch, mouse, and keyboard friendly.
3. **Live readouts & graph** — computed outputs and real-time charts updating
   as parameters change.
4. **Formula Companion** — governing equations (KaTeX) with live substituted
   values, SI units throughout, textbook constants visible.
5. **Guided Experiment Panel** — authored steps with check questions
   (“Now double ω — what happens to KE?”), validated against the stage state.
6. **Toolbar** — play/pause, slow-motion, reset to textbook defaults,
   ghost-trail/compare where applicable, Presentation Mode, Copy share link.

## Typed contract (per simulation, in code)

```ts
interface SimulationDef {
  id: string;               // textbook number, e.g. "1.7.3"
  renderer: "canvas2d" | "svg" | "three" | "animation";
  params: ParamDef[];       // { key, label, unit, min, max, step, default }
  derive: (p: Params) => Record<string, number>;  // live outputs/formula values
  sourceRef: string;        // CDC textbook section — validation traceability
  guided: GuidedStep[];     // fully authored per simulation (see example YAML)
}
interface GuidedStep {
  prompt: string;           // instruction shown to the learner
  hint?: string;            // nudge after inactivity
  check?: { question: string; options: string[]; answerIndex: number };
}
```

Worked guided-script format: `docs/examples/guided-1.7.3.example.yml`.

## Rendering rule

- **Three.js** where depth teaches better (rigid-body rotation, torque,
  3D fields, orbital/apparatus geometry).
- **Canvas 2D** for waves, oscillations, fluids/flow, ray diagrams, graphs.
- **SVG** for circuits (Kirchhoff, LCR/phasors), optics geometry, logic gates.
- **Animation + formula explorer** for theory-only subtopics.

## Modes & sharing

- **Presentation Mode:** fullscreen stage + essential controls only,
  projector/smartboard readable, all panels hidden.
- **Shareable state link:** non-default parameter values in the URL query;
  opening the link restores the exact state (teacher homework, V1).
- **Offline:** bundle cached on first visit (Service Worker); full function
  offline thereafter.

## Acceptance checklist (per simulation, all required)

- [ ] Outputs cross-checked against CDC textbook worked examples
- [ ] SI units; textbook constants/defaults (e.g. `g = 9.8 m/s²`)
- [ ] Edge cases clamped (zero, division-by-zero, min/max)
- [ ] Touch + mouse + keyboard operable; labelled controls (a11y)
- [ ] Works offline after first visit; share link reproduces state
- [ ] Every guided check answerable from the stage; `sourceRef` recorded
- [ ] Readable/usable on entry-level phone screen; 3D only if justified
