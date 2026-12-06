# Content Architecture and 10 Layout Families

## Narrative Map

Use the smallest story that fully explains the subject:

1. **Hook** — a concrete result, tension, or promise (cover: Headline + Visual).
2. **Why** — what is slow, confusing, expensive, or newly possible (`contrast` / `board`).
3. **Turning Point** — one memorable high-contrast shift (`statement` with `"tone": "dark"`).
4. **Mechanism / Flow** — how the idea, tool, or method works (`timeline` / `split`).
5. **Proof & Action** — concrete deliverables, Bento highlights, or checklist (`bento` / `showcase` / `checklist`).
6. **Closing** — one clear takeaway and next action (`ending`).

## Cover Purity Rule

Keep covers calm, wide, and focused on **Headline + Primary Visual**:
- Include `kicker`, `titleLines` (with optional `highlight`), a 1–2 sentence `lede` (<= 80 chars), one CTA, and an optional real proof image/illustration.
- `hero.facts` (3 compact numbers) is optional — shown below the fold line in `travel-scroll` and `slides`, and intentionally omitted on `tab-deck` and `workbench-scroll` covers to keep covers completely uncluttered.

## 10 Section Layout Families

1. `contrast`: old/new, before/after, pain/solution (exactly 2 items).
2. `board`: slide-like two-panel logic scene — exactly 2 panels, each with `points` (2–4 short steps) and optional `footer`, optionally paired with 1 image.
3. `bento`: **asymmetric editorial Bento grid** (preferred over plain `cards` whenever 3 or 4 items have a clear primary anchor!).
   - 3 items → tall featured left anchor (`#f2fbe0` soft lime + oversized poster number) + 2 right stacked cards.
   - 4 items → alternating Swiss **`7/5 + 5/7`** grid with Item 1 featured.
4. `statement`: **dramatic typographic interlude / big-number manifesto** (zero card clutter). Supports optional `stat` (e.g. `"48h"`), `statLabel`, centered `titleLines` + `highlight`, editorial Songti `lead`, `tags`, and `tone`: `"dark"` (`#141414` obsidian + `#c7e97a` highlight), `"light"`, or `"lime"`.
5. `cards`: 2–4 (or 6) equal cards for a symmetric capability overview (never 5; avoid >2 `cards` sections per deck).
6. `split`: text cards + real image/artifact; alternate `mediaSide` (`"left"` / `"right"`).
7. `timeline`: 3–6 ordered stages. In `travel-scroll`, renders as an editorial 2-column sticky-header timeline; in `slides`, auto-paginates at 3/slide; in `tab-deck`, renders as a horizontal connected flow (`01 → 02 → ...`).
8. `showcase`: one large real artifact or 2-up `gallery` with concise annotations.
9. `quote`: standalone typographic pull-quote break (`title`, `titleLines`, `lead`).
10. `checklist`: 2–6 actionable prep items or requirements with optional `status: "pending"`.

## Pacing & Restraint Rules

- **Never repeat the same `layout` in adjacent sections.**
- **Use at least 3 distinct layout families** in any 5+ section story, including at least one rhythm break (`statement`, `bento`, `timeline`, or `board`).
- **Surgical Dark Anchor Budget (`<= 2` per deck)**: Place `"tone": "dark"` on at most 1–2 focal elements across the entire story (e.g., 1 `statement` interlude + 1 Key Takeaway `insight` module). Keep ~90% of the deck light.
- **Density budgets**:
  - `titleLines`: 1–3 lines, <= 11 chars/line, zero 1–2 char orphans.
  - `navLabel`: 2–6 Chinese chars (critical for `tab-deck` folder tabs).
  - `section.lead`: <= 80 chars (1–2 short sentences).
  - Card `item.text`: 20–70 Chinese chars (prevents vertical crowding in 16:9 `slides` & `tab-deck`).
  - Modules (`story-components.md`): 0–2 per section, <= 4 across the story.

## Mode-Level Page Composition

- **`travel-scroll`**: One continuous editorial paper frame (`2px #000` outer border, light inner cards) with a collapsible right chapter rail on desktop (`>= 1101px`).
- **`workbench-scroll`**: Independent floating 3-dot modular workbench windows separated by dotted blueprint desk gutters (zero nested outer wrapper box), sharing the collapsible desktop rail.
- **`slides`**: Discrete gallery-pure 16:9 horizontal stages with auto-pagination.
- **`tab-deck`**: One 16:9 physical hanging folder with top index tabs and step-by-step reveal inside.
