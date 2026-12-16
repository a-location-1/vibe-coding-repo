# Theater Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page gallery of six theatre types, drawn as hand-authored SVG plans and cross-sections, with hover/focus tooltips and a "Show all labels" toggle.

**Architecture:** One HTML file holds the CSS, the theatre data (JSON in a `<script type="application/json">` tag) and a small vanilla-JS renderer. A separate dev-only Node script reads that JSON out of the HTML and validates it, so the data can be test-driven without a browser. Rendering is checked in a real browser.

**Tech Stack:** HTML, CSS, vanilla JS, inline SVG. Node 18+ (validator only, no packages).

**Spec:** `docs/superpowers/specs/2026-11-07-theater-architecture-design.md`

## Global Constraints

- Self-contained single HTML file `theater_architecture/theater_architecture.html`; no external libraries, fonts or network requests.
- Six theatres with ids and tab order: `greek`, `roman`, `elizabethan`, `proscenium`, `thrust`, `blackbox`.
- Plan view for all six. Section view for `greek`, `elizabethan`, `proscenium`, `blackbox` only.
- Tooltip = part name plus a one-line explanation. Toggle text is exactly `Labels`, **off by default**.
- Four categories, exact keys: `performance`, `audience`, `circulation`, `structure`. Legend shown. Colour must not be the only cue (also vary fill pattern/stroke).
- Works at 375px width, in light and dark mode (`prefers-color-scheme`), with keyboard (Tab focus shows tooltip) and touch (tap shows tooltip).
- Not to scale; each tab has a caption naming the era and the exemplar it loosely resembles.
- Accuracy over quantity: if unsure of a term, simplify or drop the part.
- Commit steps below run only if the user has OK'd commits for the session. After each user prompt, append to `theater_architecture/prompts.md` per `CONVENTIONS.md`.

## Review Focus

1. Labels on: no two part labels overlap (validator checks estimated text boxes).
2. Tiny parts (altar, trap door, pillars): still hoverable via a wider invisible hit stroke.
3. Switching theatre or Plan/Section with the toggle on keeps the toggle on and never leaves a stale tooltip open.
4. At 375px width the tooltip stays fully inside the viewport and the tab row scrolls rather than wraps off-screen.
5. Dark mode: all four categories remain distinguishable and label text stays legible.

## File Structure

- Create `theater_architecture/theater_architecture.html`: page, styles, JSON data, renderer.
- Create `theater_architecture/check_data.mjs`: dev-only data validator.
- Modify `index.html` (repo root): one `PROJECTS` entry.
- Modify `theater_architecture/prompts.md`: header fields at the end.

## Data schema (all tasks rely on this)

```
Theatre = { id, name, caption, views: { plan: View, section?: View } }
View    = { viewBox: "0 0 800 560", parts: Part[] }
Part    = { id, name, desc, category, d, label: { x, y, to?: [x, y] } }
```
`d` is an SVG path string (absolute coordinates inside the viewBox). `label.x/y` is the text anchor (centred); `label.to` draws a leader line to that point. `id` is unique within a view. `desc` is one sentence, 15-140 chars, ending in a period.

---

### Task 1: Page skeleton and data validator

**Files:**
- Create: `theater_architecture/check_data.mjs`
- Create: `theater_architecture/theater_architecture.html`

**Interfaces:**
- Produces: `check_data.mjs` exports `loadData(htmlPath: string): Theatre[]` and `validate(theatres: Theatre[], opts: {complete: boolean}): string[]` (list of problem messages, empty = valid). CLI: `node check_data.mjs [--complete]` prints problems and exits 1 if any. HTML contains `<script type="application/json" id="theatre-data">[]</script>`.

- [ ] **Step 1: Write the validator** with these checks (each returns a message naming theatre/view/part): required fields present and non-empty; `category` in the four keys; `desc` length 15-140 and ends with `.`; part ids unique per view; `d` starts with `M`; label point inside the viewBox; no two labels in one view overlap, using a box of width `name.length * 7` and height 14 centred on `label.x/y`; theatre ids are from the allowed six; for every theatre present, each part name listed as required in that theatre's task (Tasks 3-8, copied into a `REQUIRED` map keyed by id and view) exists, matched case-insensitively against `name`, and a `section` exists exactly for the four theatres listed above; with `complete: true`, additionally all six theatres exist in the order given.
- [ ] **Step 2: Create the HTML skeleton** with an empty JSON data tag, `<title>Theater Architecture</title>`, and body containing only a heading.
- [ ] **Step 3: Verify** `node theater_architecture/check_data.mjs` exits 0 (no theatres, valid) and `node theater_architecture/check_data.mjs --complete` exits 1 listing six missing theatres. Also unit-check the overlap rule by running `validate` on a throwaway two-part object in the scratchpad with identical label positions and confirming a problem is reported.
- [ ] **Step 4: Commit** `feat(theater): page skeleton and data validator`.

### Task 2: Renderer, tabs, tooltip, toggle

**Files:**
- Modify: `theater_architecture/theater_architecture.html`

**Interfaces:**
- Consumes: the data schema. For this task, add one throwaway theatre (`id: "greek"`, three parts, plan only) to the JSON so there is something to render; Task 3 replaces it.
- Produces: in-page state `{theatreId: string, view: "plan"|"section", showAll: boolean}`; `render(): void` redraws tabs, view switch (hidden if no `section`), SVG, legend, caption; `showTip(el: SVGGElement): void` and `hideTip(): void`. Each part renders as `<g class="part cat-{category}" tabindex="0" role="img" aria-label="{name}: {desc}">` with the visible `<path>` plus a transparent `<path class="hit">` with the same `d` and `stroke-width: 14`; its label as `<text class="label">` (plus `<line>` if `label.to`) inside the same group, visible only when the container has class `show-all`. Tooltip element `#tip` shows name in bold and desc below.

- [ ] **Step 1: Write the page** with tabs (a horizontally scrollable `role="tablist"`), caption line, Plan|Section buttons, a `Show all labels` checkbox (unchecked), the SVG stage (`width:100%`, `viewBox` from the current view), and the legend (four swatches with name, each with a distinct fill pattern).
- [ ] **Step 2: Wire behaviour.** Hover, focus and tap on a part call `showTip`; mouseleave, blur, tapping elsewhere and Escape call `hideTip`. `showTip` positions `#tip` near the part but clamps inside the viewport. Changing theatre, view or toggle calls `hideTip` first; `showAll` persists across theatre/view changes.
- [ ] **Step 3: Style** with CSS variables for the four category colours, light and dark under `@media (prefers-color-scheme: dark)`, and a visible focus outline on parts.
- [ ] **Step 4: Verify in a browser** (use the `run` skill / browser pane): open the file; with the toggle off no text is on the diagram; hover shows tooltip; toggle shows the three labels; Tab reaches each part and shows its tooltip; at 375px wide the tooltip stays on-screen. Expected: all true. Record as agent-tested.
- [ ] **Step 5: Commit** `feat(theater): renderer, tooltip and label toggle`.

### Task 3: Greek theatre (plan + section)

**Files:**
- Modify: `theater_architecture/theater_architecture.html` (replace the throwaway theatre in the JSON)

**Interfaces:**
- Consumes: schema, validator.
- Produces: theatre `greek`, caption "5th-4th c. BCE · loosely after Epidaurus".

Required part names, plan: theatron, orchestra, thymele, skene, proskenion, parodoi, diazoma, kerkides, stairways. Section: theatron, orchestra, skene, proskenion. Plan is a horseshoe-shaped theatron (more than a semicircle) around a circular orchestra with the skene across the open side; section shows seating rising up a hillside to the orchestra and a two-level skene.

- [ ] **Step 1: Add the failing check.** Run `node theater_architecture/check_data.mjs`; expected FAIL listing the missing required Greek parts (validator treats a present theatre as needing its required list even without `--complete`).
- [ ] **Step 2: Author the plan and section views** with categories: theatron/kerkides = audience, orchestra/thymele/proskenion = performance, skene = structure, parodoi/diazoma/stairways = circulation.
- [ ] **Step 3: Verify** the validator passes, then visually check both views in the browser, labels off and on, hovering every part.
- [ ] **Step 4: Commit** `feat(theater): add Greek theatre`.

### Task 4: Roman theatre (plan only)

**Files:** Modify `theater_architecture/theater_architecture.html`

**Interfaces:** Produces theatre `roman`, caption "1st c. CE · loosely after the theatre at Orange". Required plan parts: cavea, orchestra, pulpitum, scaenae frons, vomitoria, aditus, praecinctio, porticus. Plan is a true semicircle (not a horseshoe) with the stage wall joined to the cavea; no `section`.

- [ ] **Step 1: Run the validator;** expected FAIL for missing Roman parts.
- [ ] **Step 2: Author the plan view** (categories: cavea = audience; orchestra/pulpitum = performance; scaenae frons/porticus = structure; vomitoria/aditus/praecinctio = circulation).
- [ ] **Step 3: Verify** validator passes and the view looks right in the browser (no Plan|Section switch is shown).
- [ ] **Step 4: Commit** `feat(theater): add Roman theatre`.

### Task 5: Elizabethan playhouse (plan + section)

**Files:** Modify `theater_architecture/theater_architecture.html`

**Interfaces:** Produces theatre `elizabethan`, caption "c. 1600 · loosely after the Globe". Required plan parts: yard, galleries, stage, tiring house, pillars, trap door, entrances. Required section parts: yard, galleries, stage, heavens, tiring house, upper stage, discovery space, trap door. Plan is a polygonal ring around an open yard with a rectangular stage projecting in from one side.

- [ ] **Step 1: Run the validator;** expected FAIL for missing parts.
- [ ] **Step 2: Author both views** (yard/galleries = audience; stage/trap door = performance; tiring house/heavens/pillars/upper stage/discovery space = structure; entrances = circulation).
- [ ] **Step 3: Verify** validator passes; check the small parts (trap door, pillars) are hoverable in the browser.
- [ ] **Step 4: Commit** `feat(theater): add Elizabethan playhouse`.

### Task 6: Proscenium house (plan + section)

**Files:** Modify `theater_architecture/theater_architecture.html`

**Interfaces:** Produces theatre `proscenium`, caption "19th c. · loosely after the Palais Garnier". Required plan parts: foyer, stalls, boxes, circle, proscenium arch, apron, orchestra pit, stage, wings, backstage. Required section parts: stalls, boxes, circle, proscenium arch, curtain, orchestra pit, stage, fly tower, grid. Plan: horseshoe-shaped auditorium facing a rectangular stage framed by the arch. Section: stage house rising far above the auditorium.

- [ ] **Step 1: Run the validator;** expected FAIL for missing parts.
- [ ] **Step 2: Author both views** (stalls/boxes/circle = audience; stage/apron/orchestra pit/curtain = performance; proscenium arch/wings/backstage/fly tower/grid = structure; foyer = circulation).
- [ ] **Step 3: Verify** validator passes; check labels do not overlap with the toggle on in both views at 375px and desktop width.
- [ ] **Step 4: Commit** `feat(theater): add proscenium house`.

### Task 7: Thrust theatre (plan only)

**Files:** Modify `theater_architecture/theater_architecture.html`

**Interfaces:** Produces theatre `thrust`, caption "20th c. · loosely after the Stratford Festival Theatre". Required plan parts: thrust stage, seating, vomitories, upstage wall, wings, backstage, control booth. Stage juts into a wedge of seating on three sides; no `section`.

- [ ] **Step 1: Run the validator;** expected FAIL for missing parts.
- [ ] **Step 2: Author the plan view.**
- [ ] **Step 3: Verify** validator passes and the view looks right in the browser.
- [ ] **Step 4: Commit** `feat(theater): add thrust theatre`.

### Task 8: Black box (plan + section)

**Files:** Modify `theater_architecture/theater_architecture.html`

**Interfaces:** Produces theatre `blackbox`, caption "Late 20th c. · a generic studio black box". Required plan parts: flexible seating, playing area, control booth, entrances. Required section parts: flexible seating, playing area, lighting grid, catwalk, control booth. Plan: plain square room with a central playing area and movable risers; section shows the overhead grid and catwalk.

- [ ] **Step 1: Run the validator;** expected FAIL for missing parts.
- [ ] **Step 2: Author both views** (flexible seating = audience; playing area = performance; lighting grid/catwalk/control booth = structure; entrances = circulation).
- [ ] **Step 3: Verify** `node theater_architecture/check_data.mjs --complete` exits 0 (all six theatres, correct sections, all required parts).
- [ ] **Step 4: Commit** `feat(theater): add black box theatre`.

### Task 9: Cross-checks, site entry and notes

**Files:**
- Modify: `theater_architecture/theater_architecture.html` (fixes only)
- Modify: `index.html` (add one `PROJECTS` entry, `status: prototype`, matching the shape of the existing entries)
- Modify: `theater_architecture/prompts.md` (header: Files, Dates, Verified notes, Takeaway, Surprises)

- [ ] **Step 1: Run the Review Focus checks in the browser:** (1) toggle on, every theatre and view, no overlapping labels; (2) hover each small part; (3) toggle on then switch theatres and views, toggle stays on and no stale tooltip; (4) 375px width for every theatre; (5) dark mode for every theatre. Fix anything found.
- [ ] **Step 2: Proofread every `desc` and `name`** against standard theatre-history terms; simplify or remove anything uncertain.
- [ ] **Step 3: Add the `index.html` entry** by copying the pattern of an existing entry, then open the landing page and confirm the card appears hatched as a prototype and links to the project.
- [ ] **Step 4: Update `prompts.md`** header fields and set each prompt's `Verified` to the highest true level (`agent-tested` unless the user tried it).
- [ ] **Step 5: Final verify:** `node theater_architecture/check_data.mjs --complete` exits 0.
- [ ] **Step 6: Commit** `feat(theater): site entry and final checks`.

---

## Self-review

- **Spec coverage:** tabs, Plan|Section, tooltip with description, off-by-default toggle, categories + legend, captions, keyboard/touch, phone and dark mode, index entry, accuracy proofread, verification: all mapped to tasks above.
- **Types:** `Part` fields, state names and function names match across tasks.
- **Proportion:** the diagram geometry is deliberately left to the implementer; the plan pins names, categories, shapes in words and the checks.
