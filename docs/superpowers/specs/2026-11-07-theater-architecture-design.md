# Theater Architecture: design

## Intent
A single-page visual reference gallery of typical theatre buildings from ancient Greece to the present. Each theatre is a simple, clean diagram that is unlabelled by default. Hovering a part shows its name and a one-line explanation. A toggle turns every label on at once. It is a reference to browse and look things up in, not a lesson or a quiz. It is a project in a repo of small vibe-coding projects, so it follows `CONVENTIONS.md`.

## Goals
- Diagrams that feel **complete**: top-down plans, plus a side cross-section wherever a plan hides important parts (fly tower, lighting grid, raked hillside seating, galleries).
- Fast lookup: hover a part, get its name and a one-line explanation.
- Clean, calm look. Default state is an unlabelled diagram; the toggle reveals all labels.
- Adding a theatre later means adding data, not code.

## Non-goals
- Not drawn to scale, not measured from real buildings, no 3D.
- No quizzes, timelines, history essays, search, user accounts or saved state.
- No external libraries or network requests.

## Anti-goals (failure even if it technically works)
- A part's label or description that is wrong or misleading. Accuracy matters more than the number of theatres.
- Hover that is fiddly (tiny targets, flickering tooltips) or works only with a mouse.
- A cluttered diagram when labels are on (overlapping text).

## Constraints
- Self-contained single HTML file, inline SVG, no build step (repo convention).
- Folder `theater_architecture/`, file name chosen by the builder (suggest `theater_architecture.html`), with a `prompts.md` per `CONVENTIONS.md`.
- Add an entry to the `PROJECTS` array in the root `index.html` once built, as a prototype.
- Works at phone width and in light and dark mode.

## Approaches considered
1. **Data-driven SVG (chosen).** Each theatre is a data entry (parts with name, one-line description, category, shape, label position, grouped by view). One small renderer draws it and handles hover and the toggle. Trade-off: some up-front structure.
2. **Hand-written SVG per theatre.** Quick start, but hover/label/colour logic gets duplicated for every theatre and fixes must be repeated.
3. **Canvas.** Needs hand-rolled hit-testing, blurry text, no keyboard access. Rejected.

## Design decisions (made with the user)
- Tabs across the top, one theatre shown large at a time.
- Top-down plan by default. Where a theatre has a cross-section, a **Plan | Section** switch appears.
- Tooltip shows **name plus a one-line explanation**.
- A single **Show all labels** toggle, **off by default**. When on, every part of the current view shows its name on the diagram. Descriptions stay in the tooltip.

## Builder's calls (mine, open to correction)
**Theatres and views (six, "typical" examples, not specific buildings):**

| Theatre | Views | Parts to include (starting list) |
| --- | --- | --- |
| Greek (classical) | Plan, Section | theatron, orchestra, thymele (altar), skene, proskenion, parodoi (side entrances), diazoma (walkway), kerkides (wedge sections), stairways |
| Roman | Plan | cavea, orchestra, pulpitum (stage), scaenae frons (stage-wall façade), vomitoria, aditus (side entrances), praecinctio (walkway), porticus behind the stage |
| Elizabethan playhouse | Plan, Section | yard (groundlings), galleries, thrust stage, tiring house, heavens (stage roof), pillars, trap door, discovery space, upper stage/balcony, entrances |
| Proscenium (opera/classical house) | Plan, Section | stalls, boxes, circle/balcony, proscenium arch, curtain, apron, orchestra pit, stage, wings, backstage, fly tower, grid, foyer |
| Thrust | Plan | thrust stage, seating on three sides, vomitories/tunnels, upstage wall, wings, backstage, control booth |
| Black box | Plan, Section | flexible seating (risers), playing area, lighting grid, control booth, entrances, catwalk |

- Categories give colour: **performance** (stage, pit), **audience** (seating), **circulation** (aisles, entrances, vomitoria), **structure/support** (walls, backstage, fly tower). A small legend shows these. Colours must work in light and dark and not rely on colour alone to tell categories apart.
- Hover targets are the whole filled shape of the part. Keyboard focus (Tab) and tap on touch devices show the same tooltip. Small parts get a generous invisible hit area.
- Labels in toggle mode are positioned by hand per part, with leader lines where a part is too small to hold text.
- Facts (names, definitions) are written from standard theatre-history references. The builder should double-check each description. Anything uncertain gets simplified rather than guessed.
- Theatre tabs show a small caption: era and the real exemplar it loosely resembles (for example, Epidaurus for Greek). This is the only history text.

## Left to the builder
Exact shapes and proportions, colour palette, typography, file name, tooltip styling, the exact part list within reason, and how labels avoid overlap.

## Verification
Open each theatre in each view with labels off and on; hover and keyboard-focus every part; check phone width and dark mode. No automated tests needed for a static page, but the data should be sanity-checked (every part has a name, description, category and shape).
