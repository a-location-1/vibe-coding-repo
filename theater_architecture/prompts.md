# Project: Theater Architecture

> - **Files:** theater-architecture.html, check_data.mjs
> - **Dates:** 2026-11-07 → 2026-11-07
> - **Defaults:** Claude Code · Sonnet 5.5
> - **Status:** keeper
> - **Use:** personal study
> - **Reusability:** artifact medium · prompt pattern medium
> - **Tags:** single-file-html, data-viz, theming
> - **Takeaway:** superpowers is a powerful tool, but may be too heavy-weight for these kind of purposefully-tiny projects
> - **Story value:** anecdote
> - **Surprises:** Brainstorm → design → plan → build with the superpowers skills took 6 prompts; the plan's tasks were small enough to run inline. Headless Chrome via Playwright in the scratchpad let the agent test hover, focus, 375px and dark mode.

# Prompt 1 (kick off project with brainstorming):

> - **Tool:** Claude Code · Sonnet 5.5 · 2026-11-07
> - **Session:** fresh · attached: none
> - **Verified:** not-run
> - **Human edits:** none

Lets create a new project called theater-architecture. It'll be a simple project that displays diagrams of typical historical-to-present theatres (greek, classical, contemporary black box, etc) 

/superpowers:brainstorming

## Output 1:

Using brainstorming to shape this before building.

**What I understood:** a simple page called theater-architecture that shows diagrams of typical theatre types across history, from Greek amphitheatres through classical/proscenium houses to modern black boxes.

**What I found in the repo:** projects are one `snake_case` folder each with a `prompts.md`. Most are self-contained single-file HTML, with an entry in `index.html`. I've created `theater_architecture/` with its `prompts.md` header and nothing else. No code yet. Say if you'd rather I go with `theater-architecture` as the folder name instead.

Tell me if I've got any of that wrong.

**My question:** what do you want someone to get out of looking at these diagrams? For example, are you teaching how the shape of a theatre changes the relationship between audience and performer, or is this more of a visual reference gallery? The answer decides whether I draw plain floor plans, annotated diagrams that explain each part (orchestra, skene, fly tower, and so on), or something that lets you compare theatres side by side.

# Prompt 2 (answer: visual reference gallery with hover and toggle labels):

> - **Session:** continued · attached: none
> - **Verified:** not-run
> - **Human edits:** none

More of a visual reference gallery, I'm thinkign you can mouse-over each part of the simple diagram to see what it's called ("stage", "vomitorium", etc). But then also a toggle that just turns all the annotations on, but the default is an unlabelled diagram.

## Output 2:

**What I've got so far:** a visual reference gallery, not a lesson. Each theatre is a simple diagram, unlabelled by default. Hovering a part shows its name ("stage", "vomitorium"). A toggle turns every label on at once.

**My proposals (correct me):**
- One theatre shown large at a time, with a row of tabs to switch between them. A grid of small diagrams would be too cramped to hover over.
- Top-down floor plans, flat shapes, one colour per kind of part (stage, seating, circulation).
- A starting set of six: Greek, Roman, Elizabethan, Proscenium (classical/opera house), Thrust, and Black box.
- Single HTML file, no dependencies, drawn as inline SVG, so it matches the other projects here.

```
 Greek | Roman | Elizabethan | Proscenium | Thrust | Black box
 ------------------------------------------------------------
                                        [ ] Show all labels
            .-----------------.
          /      seating       \
         |     (unlabelled)     |
          \    ( orchestra )   /
            '---[  skene  ]---'

   hover a part  ->  "Orchestra" tooltip
```

**Question:** is a top-down plan enough, or do you also want a side cross-section for some theatres? Proscenium houses have parts you can't see from above, such as the fly tower and the orchestra pit. I'd start with plan views only and add sections later if it feels incomplete. Does that work?

# Prompt 3 (answer: plan views plus cross-sections where needed):

> - **Session:** continued · attached: none
> - **Verified:** not-run
> - **Human edits:** none

Yes, top-down is preferred but adding side cross-sections where necessary is excellent, as I do want the diagrams to feel complete.

## Output 3:

**Size:** this is a small project, but the diagrams are the real work, so I'll write a full design doc before building.

**How it gets built.** You've described outcomes, so I'm making this call and you can overrule it:

1. **Data-driven SVG (my pick).** Each theatre is a data entry: a list of parts, each with a name, a category (stage / seating / circulation / structure), a shape, and a label position. Plans and cross-sections are separate views of the same theatre. One small renderer draws any theatre, handles hover tooltips, and handles the show-all-labels toggle. Adding a seventh theatre means adding data, not code.
2. **Hand-written SVG per theatre.** Simplest to start, but hover, labels and colours get copy-pasted six or more times, and any fix has to be repeated everywhere.
3. **Canvas drawing.** Hover needs hand-rolled hit-testing, text is blurrier, and nothing is keyboard-accessible. It works against a reference page.

Going with 1. The cost is a bit more up-front structure, and I still have to hand-place every shape and label. I'd hand-draw the shapes rather than generate them, because accuracy matters for a reference.

**Next I'll write up the design:** the six theatres, which ones get a cross-section (at least Greek, Elizabethan and Proscenium), the part list for each, the tab/toggle behaviour, and what's out of scope. Then you approve it before any code.

**One question first:** when you hover a part, should the tooltip show just its name ("Vomitorium"), or the name plus a one-line explanation ("Passage through the seating that lets crowds enter and exit")? I'd lean towards name plus one line, since this is a reference. Which do you want?

# Prompt 4 (answer: tooltip with name plus one line; data-driven SVG):

> - **Session:** continued · attached: none
> - **Verified:** not-run
> - **Human edits:** none

Sure, name plus one-line explanation is good. And data-driven SVG is good.

## Output 4:

I've written the design to `docs/superpowers/specs/2026-11-07-theater-architecture-design.md`. It is not committed. Nothing is built yet. Please read it and approve it, or tell me what to change.

**The main points:**
- Six theatres, one shown large at a time via tabs: Greek, Roman, Elizabethan, Proscenium, Thrust, Black box.
- Top-down plan for all of them. Plan | Section switch for Greek, Elizabethan, Proscenium and Black box, where a plan alone hides key parts (fly tower, lighting grid, galleries, hillside seating).
- Tooltip = name plus one-line explanation. A "Show all labels" toggle, off by default. Keyboard focus and tap work as well as hover.
- Parts are coloured by category (performance, audience, circulation, structure), with a small legend.
- Diagrams are "typical" examples, not scaled drawings of one building.

**My calls for you to check:** the part list for each theatre (listed in the doc), the four categories and the legend, a short era/exemplar caption on each tab (e.g. Epidaurus for Greek), and keeping Roman and Thrust plan-only.

**Two things to know:** I checked the doc myself rather than sending it to a reviewer subagent. The descriptions will be written from my own knowledge of theatre history, so I'd skim them for errors once they're on screen.

Approve, or what should change?

# Prompt 5 (approve design; ask about worktrees and writing-plans):

> - **Session:** continued · attached: none
> - **Verified:** not-run
> - **Human edits:** none

Approve.

What happens now, in terms of superpowers best practice - using-git-worktrees, writing-plans? You may have noticed we are already in a branch (which is where I want this work).

## Output 5:

Plan complete and saved to `docs/superpowers/plans/2026-11-07-theater-architecture.md`. Skipped a worktree because the work stays on the current branch, as requested. Nothing is built yet.

# Prompt 6 (choose native execution; ask how skills get triggered):

> - **Session:** continued · attached: none
> - **Time:** TBD
> - **Verified:** agent-tested
> - **Human edits:** none

Native!

(And to clarify, I believe saying to go, now, is essentially equivalent to using executing-plans, because the plan already specifies that the agent should use that skill? Is the idea that the keywords are only so necessary, because the agent already is expected to use the skills?)

## Output 6:

All nine plan tasks are built and verified, no commits made (as you chose). Details are in the final message of this session: six theatres (Greek, Roman, Elizabethan, Proscenium, Thrust, Black box) with plans, plus sections for Greek, Elizabethan, Proscenium and Black box. All checks passed: data validator `--complete`, 14 validator tests, 9 UI tests, every-part hover sweep, and the 375px and dark-mode sweeps. The review was a self-review, not a fresh reviewer.

# Prompt 7 (add a Noh theatre after research; create and link a thumbnail):

> - **Session:** continued · attached: none
> - **Verified:** agent-tested
> - **Human edits:** none

Add a new architecture type, a Noh-style japanese performance space. Research it, and then add the data for it. 

In addition, please add a thumbnail for the project - create the thumbnail, and then add it to index.html.

## Output 7:

Added a Noh stage as the third tab (after Roman, in rough chronological order), with a plan view and a section view. Researched with three web searches, mainly the Columbia JAANUS glossary, the Noh Theatre site and the Stanford Noh pages. All suites pass (validator 16, UI 9, 375px and dark mode sweeps, every-part hover sweep) and `check_data.mjs --complete` reports OK. Created `_thumbs/theater-architecture.svg` (Greek horseshoe plan) and linked it from `index.html`; the card renders with the thumbnail, hatched as a prototype. Nothing is committed.

Judgment calls: I used Japanese names (Honbutai, Atoza, Hashigakari…) with plain-English descriptions. I left out the Koken-za and used generic "Front seating" and "Side seating", because the sources disagreed about seat names. The roof isn't described by the sources I found, so it relies on general knowledge.
