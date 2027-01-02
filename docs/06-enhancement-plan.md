# 06 — Live-site analysis & Chapter 1 enhancement plan

**Status (2027-01-01): E1 + E2 implemented and browser-verified locally** — mobile nav drawer, top-down 1.7.3 redesign, isolated animation clock, per-sim SEO/OG + sitemap/robots, security headers, branded 404/error/offline, a11y/contrast pass, live graphs for all 9 sims, energy gauge fix, textbook presets + worked examples, guided progress/completion, presentation control dock, PWA PNG/maskable icons + OG image. E3 items (full curriculum tree, analytics/feedback, Resources content, CI, domain, Chapter 2) remain pending.

Date: 2027-01-01 · Site: <https://fynou-nullpeak-lab.vercel.app/> (analysis baseline commit `585799d`, auto-deploy from `main`, Vercel edge `bom1` Mumbai)

## 1. What is already working (verified on the live URL)

- Latest `main` is deployed: live-substitution formulas, MCQ checks, Presentation, source refs, share links all present; stale SVG `<title>` marker gone.
- **0 console errors** on `/`, `/simulations/1.1.1`, `/1.4.1`, `/1.6`, `/1.7.3`.
- Lightweight bundle: sim route First Load JS **119 kB** (shared 103 kB); measured warm load **~21 KB transferred, FCP ~2.46 s, DCL 0.25 s** on the test browser.
- All 9 Chapter 1 routes SSG; unknown sim correctly returns **404**; `manifest.webmanifest` + SVG icon served.
- Full lab feature set already exceeds the original MVP bar for Chapter 1 (controls, readouts, live formulas, 27 guided prompts + 27 MCQs, presentation, share URLs, reduced-motion, offline SW, 8 unit tests).
- Visual design is coherent and polished (light lab UI + dark stages + cyan accent); mobile hero and full sim page look strong at 616 px width.
- The earlier “skater cropped” screenshot was the viewport fold, **not a layout bug**: stage card measures 543×478, SVG viewBox 500×440, skater bbox 262×235 — everything fits.

## 2. Issues found, ranked

### P0 — correctness, mobile navigation, performance, discoverability

1. **Skater rotation is pedagogically misleading (1.7.3).** The side-view figure rotates *in the plane of the screen* like a pinwheel and can appear lying sideways. A skater spins about a **vertical** axis; a side view should not tumble. Fix: top-down axial view (circle/head/shoulders + radial arms/weights rotating about centre), or a non-rotating side view where only arm distance changes and a separate top-view spin indicator rotates. **Effort M.**
2. **No mobile navigation.** At ≤900 px `.nav-links` is `display:none`; at ≤620 px the CTA is also hidden and there is **no hamburger**. Footer links are only Home/About/Resources/Privacy (no Simulations/Curriculum). On a phone, navigation between sections is effectively dead except the logo/home cards. **Effort S.**
3. **Whole-lab re-renders ~30×/s.** The rAF clock (`stageTime`) lives in `SimulationLab`, so every slider/readout/formula/guided panel re-renders each frame even though only the stage animates. Risks jank and battery drain on entry-level phones (the core audience). Move the clock into an isolated stage component/hook; keep parent state only for timed-trial completion. **Effort M.**
4. **SEO/social metadata is identical on every page.** All 9 sims and static pages share one `<title>`/description; no per-sim `generateMetadata`, no Open Graph/Twitter cards, no canonical, no `theme-color`. Shared homework links therefore have no rich preview and sim pages are weakly indexed. **Effort S.**
5. **No `sitemap.xml` or `robots.txt`** (both 404). **Effort S.**
6. **Security headers minimal** — only HSTS; add `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` (and a carefully tested CSP) via `next.config`. **Effort S.**
7. **No custom `error.tsx` / branded `not-found.tsx`** (default Next 404 only). **Effort S.**
8. **Accessibility details:** guided-step changes don't move focus or announce the new question (screen-reader users can lose context); small muted text (`#82909c` 10 px source notes) likely fails WCAG AA contrast; verify focus-visible on all controls. **Effort S.**

### P1 — simulation depth & PhET-style completeness

9. **No live graphs.** The blueprint and PhET style call for real-time plots; today only progress bars exist. Add one reusable dependency-free SVG `LiveGraph` and use it for: KE vs ω (1.2), ω(t)/θ(t) (1.5), ω ramp (1.7.2), L vs d (1.7.3), energy bars. **Effort M.**
10. **Energy bar auto-scale bug (1.2).** The bar scale is fixed 0–1000 J while the default KE is ~21 J, so the bar renders nearly empty. Auto-scale to the current parameter range (or log/tick scale). **Effort S.**
11. **No “textbook worked example” presets.** Defaults don't reproduce CDC worked numbers (e.g. 1.5 uses τ=12/I=1 → α=12, while the textbook example is τ=11.76, I=0.96, r=1.2 → α=12.25, a=14.7). Add a **“Load textbook example”** preset per sim (and set 1.5 defaults to the textbook values) — strengthens validation and teacher trust. **Effort M (content extraction).**
12. **Per-sim model/visual refinements** (see §3).
13. **Guided mode has no completion state** — no per-step correct markers or “experiment complete” summary. Add progress dots/checkmarks and a completion card (optionally a final challenge). **Effort S.**
14. **Presentation Mode hides all controls** — teachers must exit to change a variable. Add a compact presentation toolbar (play/pause/reset + the 1–2 key sliders). **Effort M.**
15. **Formula typography** — live formulas are monospace chips (fine, but long lines scroll on mobile). Optional KaTeX reintroduction for proper fractions/vectors; decide whether the dependency is worth it. **Effort M.**
16. **PWA installability polish** — only an SVG icon; add maskable PNG 192/512 + apple-touch-icon, an offline fallback page, and an “available offline”/update prompt. **Effort S–M.**

### P2 — platform, pilot, growth

17. **Curriculum page shows only Chapter 1.** Surface all 5 units/25 chapters from `data/curriculum.yml` with Chapter 2–25 as non-linked “Coming soon” rows with sim counts (avoids dead links, communicates roadmap, adds structure). **Effort S.**
18. **No analytics or feedback loop** despite the approved pilot success criteria. Add privacy-friendly **Vercel Analytics** and a per-sim **“Was this helpful? / Report an issue”** widget (store in Neon or forward to a simple endpoint). **Effort M.**
19. **Resources page is a placeholder** — add a printable Chapter 1 formula sheet, teacher classroom guide, and textbook-section mapping. **Effort M.**
20. **CI missing** — add GitHub Actions running `typecheck`, `test:physics`, and `build` on PR/push. Delete the merged remote branch `nullpeak03-repository-analysis`. **Effort S.**
21. **Custom domain** decision (e.g. `fynou.com` / `.org.np`) and Vercel project settings; current `*.vercel.app` is fine for pilot. **Effort S.**
22. **Teacher share → QR code** for projecting/handing out a state link (nice-to-have). **Effort S.**
23. **Chapter 2 — Periodic Motion (7 sims)** after Chapter 1 polish, reusing registry/checks/tests/graph component. **Effort L.**

## 3. Chapter 1 — per-simulation enhancement list

| ID | Current state | Key enhancement(s) | Effort |
|---|---|---|---|
| 1.1.1 | Single rotating point, v/a vectors | Add a second point at r/2 (same ω, different v) to show v=rω; add swept θ readout; optional constant-α mode with ω=ω₀+αt | M |
| 1.2 | Flywheel + fixed-scale energy bar | Fix bar auto-scale; add KE-vs-ω live curve; add I presets (ring/disc/rod) | M |
| 1.3.1 | Equivalent ring + 4 masses | Add shape presets (ring/disc/sphere) with correct I; make mass-distance the control and derive K; avoid I/M being set independently | M |
| 1.4.1 | Rod centre/end via binary slider | Replace step slider with Centre/End segmented toggle; add gravity “release from horizontal” fall mode (textbook example) vs constant-rate spin; show ω(t) | M |
| 1.5 | Wheel + torque trial | Default to textbook 11.76/0.96/1.2 values; show ω=αt and θ=½αt²; add ω(t) graph; clarify force vector scale | S–M |
| 1.6 | Angle/work/power trial | Add W vs θ and P vs t readouts/graph; add textbook aircraft-engine preset (200 kW, 1500 rpm) | S |
| 1.7.1 | Point mass + L glyph | Add I shape control; right-hand-rule axis marker; CTA to 1.7.3 conservation | S |
| 1.7.2 | ΔL/Δt trial | Add linear ω-ramp graph and ΔL bar; sign-direction annotation | S |
| 1.7.3 | Chair + weights, conservation math correct | **Redesign view to top-down axial spin** (P0); L-vs-d graph; textbook preset I 3→1.5 ⇒ ω 4→8; import body/reference constants instead of hardcoding 1.2/0.7 | M |

## 4. Proposed execution order

- **E1 — Trust & polish (P0):** items 1–8 (mobile nav, skater view, render perf, SEO/sitemap/robots, headers, 404/error, a11y). One focused PR; auto-deploys to Vercel.
- **E2 — Simulation depth (P1):** graph component + energy fix + textbook presets + per-sim refinements + guided completion + presentation toolbar + PWA icons.
- **E3 — Platform & pilot (P2):** full curriculum tree, analytics/feedback, real Resources, CI/branch cleanup, domain, then Chapter 2.

## 5. Open decisions for owner

1. Execute E1 first, or jump straight to specific sim upgrades / Chapter 2?
2. Approve the top-down redesign of 1.7.3?
3. Add Vercel Analytics + feedback widget (and where feedback is stored)?
4. Reintroduce KaTeX and/or Three.js anywhere, or stay dependency-light SVG?
5. Custom domain now or stay on `*.vercel.app` for the pilot?

---

## Decision log — Chapter 1 review fix pass (2027-01-02)

Owner approved **P0 + P1 + P2 (everything)**, **KaTeX**, and **keep corrected 2D**.

- The fast animated **SVG 2D** stages are the canonical Chapter 1 implementation;
  the Three.js rotating-chair (1.7.3) is **deferred** as an optional future toggle.
- KaTeX renders Formula Companion equations; numeric substitution stays in the
  collapsible algebra block.
- Full 6-tier curriculum tree shipped at `/curriculum` (Ch.1 live, Ch.2–25 marked
  “Coming soon”); sim breadcrumbs show Unit → Chapter → subtopic.
- Added CI (typecheck + physics tests + build), 1.3.1/1.7.1 presets, shared
  `SimCard` thumbnails, and a rolling-motion incline enrichment panel on 1.2.
