# Auto Visual Sourcing Guide (Transcript → Real Assets + Delegated Illustration Skill)

When the user supplies a raw transcript (逐字稿), article, or outline without ready-made images, **never build a text-only wall of cards**. Run this **Two-Track Visual Pipeline** before authoring `story.json` so real tools carry real visuals and abstract concepts carry high-taste hand-drawn illustrations.

---

## Visual Budget (Curated, Never Spammed)

| Slot | Visual Track | Count |
|---|---|---|
| **Cover (`hero.image`)** | Track 2 (delegated conceptual illustration) — or Track 1 hero screenshot if the entire deck is about one product | **1** |
| **Chapters mentioning real tools/products** (e.g., WorkBuddy, ima, Cursor, Notion, Feishu) | **Track 1**: official `logo` badges on cards (`item.logo` / `section.logos`) + 1–2 crisp official website/UI screenshots (`split` / `showcase`) | **As mentioned** (1–2 screenshots max) |
| **Abstract method / turning-point / workflow chapters** | **Track 2**: delegated illustration skill (`split` / `board` / `showcase`) | **1–3** (total 2–4 illustrations including cover) |
| **Rhythm-break chapters** (`statement`, `bento`, `timeline`, `contrast`) | Pure typography + optional crisp `item.logo` badges | **0 full images needed** |

---

## Track 1 — Real-World Entity Sourcing (Official Logos & Product Screenshots)

Whenever the transcript mentions concrete software, AI tools, websites, or brands (e.g. `WorkBuddy`, `ima`, `Notion`, `Claude`, `Cursor`, `Feishu`, `Obsidian`):

1. **Extract entities & official URLs**: Scan the transcript for every concrete product/tool/brand name and confirm its official homepage URL (via web search if not provided).
2. **Fetch authentic logos & 2× Retina screenshots via `scripts/fetch_visuals.mjs`**:
   ```bash
   # Single official brand logo (verifies real image magic bytes; auto-aligns .svg/.png extension)
   node scripts/fetch_visuals.mjs logo --url https://ima.qq.com --out ./work-assets/logo-ima.png

   # Single 2x Retina desktop screenshot (1280x800)
   node scripts/fetch_visuals.mjs screenshot --url https://ima.qq.com --out ./work-assets/shot-ima.png

   # Or batch-fetch all real assets from a manifest JSON:
   node scripts/fetch_visuals.mjs batch ./work-assets/visual-plan.json
   ```
3. **Wire into `story.json`**:
   - Official logos → **`item.logo`** (renders a crisp white-framed badge on `cards`, `bento`, `contrast`, `timeline`, `checklist`, `board`, and `tab-deck`) and/or **`section.logos`** (`[{"src": "...", "name": "ima"}]` tool-chip bar).
   - Real screenshots → **`section.media`** (`split` / `showcase`) or **`section.gallery`** (2-up comparison). All render with `object-fit: contain` on pure white stages — zero cropping.
4. **Track 1 Guardrails**:
   - **Never AI-generate fake brand logos** for real products.
   - **Never bypass logins, paywalls, or CAPTCHAs**: if `fetch_visuals.mjs` reports `gated: true`, keep the official `logo` and either ask the user for a local screenshot or pair the chapter with a Track 2 conceptual illustration.

---

## Track 2 — Conceptual Illustrations via Direct Skill Delegation

**IRON RULE: Do NOT reinvent ad-hoc illustration prompts inside `scroll-story-ppt` when an illustration skill is already installed!** Always delegate directly to the user's calibrated illustration skill so its character identity, brush/colored-pencil texture, calibrated examples, and QA checks remain 100% intact.

### Delegation Priority (Automatic Discovery)

Check which illustration skill is installed in the user's local skills directory (or explicitly named by the user) in this exact order:

1. **User-specified illustration skill**: If the user explicitly names an illustration skill (including any personal IP illustration skill they maintain), load and follow that skill's `SKILL.md` directly.
2. **Installed personal IP / Xiaohei-adapted illustration skill**: If the user has a customized personal-IP editorial illustration skill installed locally, read that skill's `SKILL.md`, `references/`, and pass its own identity reference + style calibration examples verbatim.
3. **Standard Xiaohei skill (`ian-xiaohei-illustrations`)**: If installed and no custom personal IP skill is requested, read and follow `ian-xiaohei-illustrations/SKILL.md` directly.
4. **Built-in fallback (when no external illustration skill is installed)**:
   - Generate standalone 16:9 pure-white (`#FFFFFF`) minimalist hand-drawn conceptual sketches (crisp black ink line art, >=35% white space, one original physical metaphor, <=6 short Chinese handwritten labels, lime `#84cc16`/`#c7e97a` flow accents, zero PPT infographic clutter).

### Handoff Contract (What `scroll-story-ppt` Passes to the Delegated Skill)

Keep the boundary crystal clear so the delegated skill's aesthetic is NEVER degraded:

1. **Shot List (2–4 standalone images max)**:
   - Slot (`hero.image` or `sections[i].media`)
   - One-sentence core idea / metaphor theme
   - 3–6 exact short Chinese labels (2–7 chars each)
2. **Presentation Integration Constraints**:
   - **Aspect ratio**: `16:9` horizontal
   - **Pure solid white `#FFFFFF` background** (required so illustrations blend seamlessly onto white presentation canvases; if the delegated skill includes a pure-white background normalizer script, run it to guarantee >=99% pure white border!)
   - **No top-left diagram titles or dense poster copy** (headlines and explanations live in `scroll-story-ppt`'s crisp HTML typography, not inside the image!)
3. **Output Naming & Visual QA**:
   - Save sequentially to `<project>/assets/01-cover.png`, `02-<topic>.png`, etc.
   - Visually inspect every generated image via `read_file` against the delegated skill's `qa-checklist.md` (character consistency, texture quality, pure `#FFFFFF` background, zero misspelled Chinese) before wiring into `story.json`.
