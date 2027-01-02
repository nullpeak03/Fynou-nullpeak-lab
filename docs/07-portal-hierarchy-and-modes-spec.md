# 07 — Simulation Portal Hierarchy & Modes Spec (Pre–Chapter 2)

**Status:** Draft specification for owner review  
**Goal:** Build the scalable `Class → Subject → Unit → Chapter → Topic → Simulation` home portal and **Student / Teacher Modes** before starting Chapter 2 (*Periodic Motion*).  
**V1 Constraints (`01-product-vision-objectives.md`):** No accounts or login, no server-side tracking, mobile-first for entry-level Android phones (~360–390 px), offline cache-on-visit PWA, navy/cyan branding.

---

## 1. Route Architecture (Zero Broken Links)

Keep your existing `/simulations/[code]` routes unchanged so every shared homework link (`?distance=0.25`, etc.) keeps working forever. Layer the browsing hierarchy in front of them:

| Route | Hierarchy Level | What It Shows | V1 Content Status |
| :--- | :--- | :--- | :--- |
| `/simulations` | **Portal Home (Entry)** | Mode switch (`Student` / `Teacher`), quick search by code/formula/title, Grade 11 & 12 class cards, `Continue` / `Live Now` shortcut directly to Ch. 1 | **Live** |
| `/simulations/class/[grade]` | **Class** (`11`, `12`) | Subjects for that class (`Physics`, plus locked placeholders for `Chemistry`, `Math` if desired) | `12` Live; `11` Coming soon |
| `/simulations/class/[grade]/[subject]` | **Subject** (`physics`) | All 5 NEB Units with sim counts, progress bar (local-only), and status badges (`Live`, `Next`, `Planned`) | Unit 1 active; Units 2–5 Planned |
| `/simulations/class/[grade]/[subject]/[unit]` | **Unit** (`unit-1-mechanics`) | Chapters inside that Unit (`Ch 1: Rotational Dynamics`, `Ch 2: Periodic Motion`, etc.) | Ch 1 `9/9 Live`; Ch 2 `Next` |
| `/simulations/class/[grade]/[subject]/[unit]/[chapter]` | **Chapter** (`ch-1-rotational-dynamics`) | **Topic groups** (`1.1`, `1.2`, … `1.7`) with simulation cards, preview thumbnails, core formula badge, presets count, and CDC page refs | Ch 1 `Live` |
| `/simulations/[code]` | **Simulation** (`1.1.1`–`1.7.3`) | Full 7-level breadcrumb + interactive lab + mode-aware controls | Ch 1 `Live` (all 9) |

**Breadcrumb rule inside every simulation:**
`FYNOU / Grade 12 / Physics / Unit 1 · Mechanics / Ch 1 · Rotational Dynamics / 1.7 Conservation / 1.7.3`

This resolves the missing **Topic** level from your Round 2 review so the UI matches your Vision doc exactly.

---

## 2. Home Page (`/simulations`) UI Layout

Design mobile-first (single column at 360–390 px, 2–3 column grid on desktop):

1. **Compact Header Strip:** Title (*NEB Virtual Physics Lab*), a segmented pill toggle **`Student Mode | Teacher Mode`** (persisted in `localStorage` + overridable via `?mode=teacher` / `?mode=student`), and a clean search bar (`Search by topic, formula, or code — e.g. 1.7.3, torque, Iω`).
2. **Jump Right In (Above the Fold):**
   - In **Student Mode:** One card showing **Last Opened Simulation** (from `localStorage`) or **Start Chapter 1: Rotational Dynamics (9 live sims)**.
   - In **Teacher Mode:** Two quick actions: **Open Classroom Presentation** (Ch. 1 playlist) and **Build Homework Share Link** (copy URL with `?mode=student&hideAnswers=1`).
3. **Choose Your Class:**
   - **Grade 12 (+2)** — Active card (`Physics: 9 / 186 simulations live · Ch. 1 complete`).
   - **Grade 11 (+2)** — Clearly styled `Coming Soon` card (shows NEB syllabus preview, disabled or opens a short roadmap teaser so students know it's planned).
4. **Live Now Showcase:** A compact row of **Unit 1 → Chapter 1** topics so first-time visitors are never more than **2 taps** from manipulating a simulation (no forced 5-click maze!).

**Status Badges (Use Consistently Everywhere):**
- `LIVE` (teal/green) — Interactive, QA-passed.
- `BUILDING` (amber) — Chapter currently in development (e.g., Ch. 2 *Periodic Motion*).
- `PLANNED` (muted slate) — Mapped from NEB/CDC syllabus, not yet built.

---

## 3. Student Mode vs. Teacher Mode (Zero-Login V1)

Both modes use the exact same simulation engine and routes—only UI defaults, visibility toggles, and classroom helpers change. Store preference in `localStorage` (`fynou_mode`) and always let a URL parameter (`?mode=student` or `?mode=teacher`) override it for shared links.

| Feature / Surface | Student Mode (Default) | Teacher Mode (Classroom) |
| :--- | :--- | :--- |
| **Portal Home focus** | Continue learning, local *"Completed"* checkmarks, search by exam topic/formula | Chapter lesson deck order, quick *"Copy Homework Link"*, *"Project"* buttons |
| **Simulation Entry View** | Guided Exploration + *Make a Prediction* visible immediately | Canvas + Formula Companion prioritized; larger classroom-friendly controls |
| **Check Question Answers** | Hidden until student selects an option / attempts | One-tap **`Reveal Answer`** / **`Hide Answers`** switch for live questioning |
| **Presentation Mode** | Available as optional button | Promoted to primary **`Project (Fullscreen)`** action, hiding header & sidebar |
| **Share State Link** | Copies plain state link (`?distance=0.25`) | **Homework Link Builder:** copies state URL + optional `?mode=student&hideAnswers=1&guided=1` |
| **Textbook & Exam Notes** | CDC page refs + worked example presets | Same CDC refs + short **NEB / IOE Teaching Note** (common misconception to point out in class) |
| **Next/Prev Navigation** | `Previous / Next Simulation` in chapter order | Compact **Lesson Strip** at top/bottom to jump directly between Ch. 1 sims on a smartboard |
| **Local Progress (no account)** | Toggleable `"Mark practiced"` checkbox saved in `localStorage` | Subtle `Reset demo` button to restore textbook default values between class periods |

**Important Teacher UX Detail:** Never hide controls permanently in Teacher Mode—teachers often want to switch back to a student's view live. Keep the `Student | Teacher` pill reachable in one tap from the header (or Exit Presentation bar).

---

## 4. Minimal Data Model (`data/curriculum.yml`)

Keep one source of truth that scales cleanly to Grade 11, SEE (8–10), IOE/CEE entrance, and Bachelor's labs without schema rewrites:

```yaml
classes:
  - id: "grade-12"
    label: "Grade 12 (+2)"
    board: "NEB"
    status: "active"
    subjects:
      - id: "physics"
        label: "Physics"
        status: "active"
        units:
          - id: "unit-1-mechanics"
            number: 1
            label: "Mechanics"
            status: "active"
            chapters:
              - id: "ch-1-rotational-dynamics"
                number: 1
                label: "Rotational Dynamics"
                status: "live"
                topics:
                  - id: "1.1"
                    label: "Equations of Angular Motion"
                    simulations:
                      - code: "1.1.1"
                        title: "Linear and angular kinematics"
                        formula: "v = rω · a_c = rω²"
                        status: "live"
                        cdcPages: "pp. 10, 18"
                        teacherTip: "Highlight that halving r at constant ω halves a_c (do not confuse with v²/r at constant v)."
              - id: "ch-2-periodic-motion"
                number: 2
                label: "Periodic Motion"
                status: "building"
                topics: []
```

**Why this helps your solo workflow:**
- Adding Chapter 2 only means populating YAML entries under `ch-2-periodic-motion`—all breadcrumbs, counts, filters, cards, and Next/Prev links update automatically.
- Adding `teacherTip` directly in YAML keeps your Teacher Mode callouts grounded and quick to write (1 sentence per sim).
- Zero database migration overhead required during V1 while keeping a 1:1 shape for Neon later.

---

## 5. Solo-Dev Guardrails (Avoid Scope Creep)

Ship this lean so you return to Chapter 2 quickly:
- **Do NOT build:** User accounts, login walls, teacher dashboards with student submissions, Nepali UI toggle, or server-side analytics (all explicitly out of V1 in `01-product-vision-objectives.md`).
- **Do NOT build empty pages for all 25 chapters:** Render locked/planned cards with NEB chapter titles from YAML and a single compact status state—no dead 404 links.
- **Keep search 100% client-side:** Filtering 186 YAML entries in memory takes <1 ms and works **offline** in your PWA.
- **Cap homework link builder at 3 toggles:** Include preset state, force Student Mode (`?mode=student`), and lock answers hidden until attempted (`?guided=1`).

---

## 6. Build & Acceptance Checklist (Before Starting Chapter 2)

- [ ] Add `Topic` level and `teacherTip` field to `data/curriculum.yml` (covering all 9 Ch. 1 sims + Ch. 2 stub).
- [ ] Build `/simulations` Portal Home with `Student | Teacher` toggle, instant offline search, Class 11/12 cards, and `Live Now` shortcut (max 2 taps to any Ch. 1 sim).
- [ ] Wire dynamic routes: `class → subject → unit → chapter` with consistent `LIVE` / `BUILDING` / `PLANNED` badges and full 7-level breadcrumbs inside `/simulations/[code]`.
- [ ] Persist `fynou_mode`, `last_visited_sim`, and optional `practiced_sims[]` strictly in `localStorage` (zero cookies/accounts).
- [ ] Support URL query overrides (`?mode=teacher`, `?mode=student`, `?hideAnswers=1`) so teachers can share clean homework links.
- [ ] Add Teacher Mode **`Project (Fullscreen)`**, **`Reveal / Hide Answers`**, **`Reset Demo`**, **`Homework Link Builder`**, and 1-sentence **`NEB / IOE Teaching Note`** inside the simulation template.
- [ ] Confirm offline PWA reload still works for `/simulations` and existing `/simulations/[code]` links remain intact.
- [ ] Quick check on ~360–390 px Android viewport so Class/Unit/Chapter cards and the mode switch never overflow horizontally.
