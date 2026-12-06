---
name: scroll-story-ppt
description: "Create or revise deterministic, self-contained HTML story presentations in a locked Lime Brutalism / New Brutalism Light design system with four modes: tab-deck (复古文件夹), slides (极简宽屏 PPT), workbench-scroll (粗野窗口长卷), and travel-scroll (轻野杂志长卷). Use for 复古文件夹、极简宽屏 PPT、粗野窗口长卷、轻野杂志长卷、滚动介绍页、长卷网页、网页 PPT、左右翻页演示、文件夹步进演示、录屏口播课件、教程讲解页、比赛路演页."
---

# Scroll Story PPT

Build one editorial-grade, `file://`-openable HTML presentation from any long-form content using a **locked, self-contained template engine**, **strict pre-build validation**, and **automated headless-Chrome visual QA**. Anyone running this skill produces the exact same high-taste visual standard every time.

## Five Iron Rules (Zero Drift, Maximum Taste)

1. **Data-Only Authoring**: **NEVER hand-write HTML or invent custom CSS overrides in `index.html`.** Author `story.json` only, then stamp out and verify with `scripts/scaffold_story.py --verify`. Every past bug or inconsistent look came from ad-hoc CSS edits.
2. **Zero Orphan Lines**: Author explicit `titleLines` on `hero`, every `section`, and `ending` so each line is a complete semantic phrase (`white-space: nowrap`, 1–3 lines, <=11 chars/line). Ending on 1–2 dangling characters is a hard validation error.
3. **Cover Purity**: The cover's protagonists are **Headline + Illustration/Visual**. Never cram badges, stat cards, or noisy helper captions onto the cover visual stage (`tab-deck` and `workbench-scroll` enforce pure covers automatically; keep `hero.lede` <= 80 chars).
4. **Two-Green Discipline**:
   - **Soft Lime `#c7e97a`** (`--accent-light`): ALL large green fills (CTA buttons, Key Insight boxes, highlighter strokes, active step pills, ending ribbons). **Never fill large buttons with `#84cc16`.**
   - **Strong Lime `#84cc16`** (`--accent`): Small point accents ONLY (window dots, `✦` active sparkle, progress bar, scrollbar thumb, bullet dots).
   - Yellow `#fde047` / `#fef9c3` <= 10%; **never introduce a third vivid hue** (no red, blue, purple, or orange).
5. **Surgical Dark Anchor Budget (`<= 2` per deck)**: Keep ~90% of every deck bright white/paper light, and place **1–2 `#141414` obsidian anchor moments** (a `layout: "statement", tone: "dark"` interlude and/or a `tone: "dark"` Key Takeaway `insight` module) with pure white headings and `#c7e97a` highlights for magazine-level contrast rhythm.

## Choose One of Four Locked Modes

Read [mode-routing.md](references/mode-routing.md) before authoring. The exact same `story.json` renders across **all four modes** via `meta.mode` or `--mode`:

| Mode | Chinese Name | Best For | Visual & Interaction Grammar |
|---|---|---|---|
| `travel-scroll` | **轻野杂志长卷**（默认） | 产品介绍、长文叙事、作品集、方法论发布 | 外硬内轻：暖纸底 `#fafbf8`、仅最外层 `2px #000` 硬框、内层浅灰绿细框 `#dce5ce` + 宋体导语双字体 + 左侧粘性时间线；桌面右侧目录支持 **`收起 ›` / `M`** 折叠 |
| `workbench-scroll` | **粗野窗口长卷** | 工具教程、搭建日志、流程拆解、技术分享 | 由外到内彻底粗野：点阵蓝图底 `#f7f7f7`、封面与每章均为独立悬浮的三圆点工作台硬框（无套娃外框）、全无衬线+等宽字体、黄色图注条、底部 `#000` 状态栏、可收起目录 |
| `slides` | **极简宽屏 PPT** | 现场演讲、比赛路演、讲师控节奏汇报 | 纯净 16:9 固定舞台；自动分页（时间线 >3 条、卡片/Bento >4 张、模块独立成续页）；暗黑宣言屏全幅切换黑曜石底；键盘与按钮左右翻页 |
| `tab-deck` | **复古文件夹** | **录屏口播讲解、分步教程、软件/概念拆解视频** | 固定 16:9 物理吊挂文件夹（带叠纸厚度边）；左上白耳 + 顶部浅绿/浅黄交替索引标签，激活页上升并无缝融入白纸；纯净主标题+配图封面；`→`/`Space` 逐张揭晓右侧卡片或横向流程 |

## High-Taste Pacing & Copy Blueprint

Follow this proven rhythm so every presentation feels curated by an art director (read [content-and-layouts.md](references/content-and-layouts.md) for all 10 layouts):

- **Recommended 5–6 chapter arc**:
  1. `contrast` (旧痛点 vs 新方式, 2 items)
  2. `board` (双面板逻辑拆解 + 可选 `stats` 模块)
  3. `statement` with `"tone": "dark"` + optional `stat` (如 `"48h"` — 整份演示最强的呼吸与记忆点!)
  4. `timeline` (3–5 步完整流程)
  5. `split` (图文并排 + `"tone": "dark"` Key Takeaway `insight` 模块)
  6. `bento` (3 卡「左大主卡 + 右两卡」或 4 卡「`7/5 + 5/7` 瑞士不对称网格」，打破平庸等宽卡片)
- **Strict copy budgets** (enforced by `validate_story.py`):
  - `hero.titleLines` / `section.titleLines`: 1–3 lines, <= 11 chars per line, zero 1–2 char orphans.
  - `navLabel`: **2–6 Chinese chars** (keeps `tab-deck` index tabs & scroll rail crisp).
  - `hero.lede` & `section.lead`: 1–2 concise sentences (<= 80 chars).
  - Card `item.text`: **20–70 chars** (prevents vertical overflow inside 16:9 `slides` & `tab-deck`).
  - `tab-deck` total chapters: **4–7 content sections** (total 6–9 folder tabs).
  - Modules (`story-components.md`): 0–2 per section, <= 4 across the entire deck.

## Deterministic Workflow (SOP)

1. **Inspect inputs & existing local media**: Read the user's transcript (逐字稿), article, outline, and any user-provided images.
2. **Auto Visual Sourcing (Mandatory when input is a transcript/text lacking sufficient visuals)**: Read [auto-visual-sourcing.md](references/auto-visual-sourcing.md) and execute the **Two-Track Visual Pipeline** so every deck achieves genuine 图文结合 without clutter:
   - **Track 1 — Real Tools / Brands (`scripts/fetch_visuals.mjs`)**: Whenever the transcript mentions real products or tools (e.g., `WorkBuddy`, `ima`, `Notion`, `Cursor`, `Claude`, `Feishu`), find their official URLs and fetch real **official logos** (`item.logo` / `section.logos`) and 1–2 clean **2× Retina website/UI screenshots** (`section.media` / `section.gallery`). Never hallucinate fake brand logos and never bypass logins/CAPTCHAs.
   - **Track 2 — Conceptual Illustrations (Open Plug-In Delegation)**: For the cover (`hero.image`) and 1–3 abstract cognitive anchors (total **2–4** standalone 16:9 pure-white `#FFFFFF` illustrations), **NEVER invent a knockoff prompt inside `scroll-story-ppt` when an illustration skill is installed**. Delegate directly in priority order: **(1) any user-specified or personal IP illustration skill installed in the user's skills folder → (2) `ian-xiaohei-illustrations` (when installed) → (3) clean built-in pure-white editorial sketch fallback if no illustration skill is installed**. Pass only the concise shot list, `16:9` ratio, and pure `#FFFFFF` background requirement, letting the delegated skill own 100% of character identity, texture calibration, and visual QA.
3. **Select the mode** and state it explicitly:
   - Screen-recording / step-by-step tutorial → `tab-deck`
   - Live talk / pitch deck → `slides`
   - Tool / workflow / technical guide → `workbench-scroll`
   - Editorial / article / product story (default) → `travel-scroll`
4. **Author `story.json`** following [story-schema.md](references/story-schema.md) (see [example-story.json](references/example-story.json) as gold standard). Wire fetched `logo` / `logos` / screenshots and generated IP illustrations cleanly. Omit `meta.author` / `hero.avatar` if the user has none — the engine adapts cleanly with zero hardcoded personal branding.
5. **One-command Validate + Build + Headless-Chrome QA** (mandatory):

```bash
python3 scripts/scaffold_story.py story.json \
  --mode tab-deck \
  --output <output-folder> \
  --overwrite \
  --verify
```

(Or run the three gates separately: `validate_story.py`, `scaffold_story.py`, and `verify_render.mjs`.)

6. **Inspect `_verify/` screenshots visually**: Open the generated screenshots in `<output-folder>/_verify/` (cover, statement/bento/step states, ending, mobile `390px`) to confirm visual polish.
7. **Deliver**: Return the absolute path to `<output-folder>/index.html` and key preview screenshots after completing [quality-checklist.md](references/quality-checklist.md).

## Auto-Fix Playbook (When a Gate Fails)

Never hack CSS to silence a failure — fix `story.json` and re-run `--overwrite --verify`:

| Gate Error | Exact Fix in `story.json` |
|---|---|
| `titleLines ends with an orphan phrase (<=2 chars)` | Rebalance words across `titleLines` so every line has >= 3 chars. |
| `Clipped title-line` | Shorten the flagged phrase in `titleLines` to <= 9–10 Chinese chars or split into 2 balanced lines. |
| `Slide N vertical overflow` / `Tab-deck stage vertical overflow` | Shorten card `item.text` to <= 55 chars, cut extra `points` to 3, or split a crowded section into two chapters. |
| `Adjacent sections cannot repeat layout` | Swap one neighbor to `bento`, `board`, `statement`, `split`, or `timeline`. |
| `Too many dark anchors` | Keep `"tone": "dark"` on at most 1–2 key moments (`statement` and/or 1 `insight` module). |
| `Local media not found` | Fix the path relative to `story.json` (or remove the unused image field). |
| `Low-contrast dark text inside .is-dark` | Report as template bug (should never occur with the locked engine). |

## Core Output (100% Portable & Offline-Ready)

Every build produces a self-contained folder openable directly via `file://` (works offline with bundled `SourceHanSansCN` + macOS/system serif/display fallbacks, and progressively enhances with `Space Grotesk`, `JetBrains Mono`, and `Noto Serif SC` when online):

- `index.html` — locked 4-mode renderer
- `story-data.js` — compiled from `story.json`
- `assets/` — locally copied media
- `fonts/` — bundled `SourceHanSansCN-Regular.otf` & `SourceHanSansCN-Heavy.otf`

## Reusable Resources

- `assets/starter/index.html`: locked 4-mode renderer (Lime Brutalism + Dual-Font Editorial Typography + Bento + Dark Anchors + Native Tool Logo Badges).
- `scripts/fetch_visuals.mjs`: zero-dependency real-world official logo & 2× Retina screenshot fetcher (`logo` / `screenshot` / `batch`).
- `scripts/validate_story.py`: strict pre-build validator (schema, orphan lines, copy budgets, dark-anchor ceiling, media & logos).
- `scripts/scaffold_story.py`: deterministic builder with integrated `--verify` pipeline.
- `scripts/verify_render.mjs`: zero-dependency headless-Chrome CDP gate (viewport clip, contrast, clipping, overflow, multi-device screenshots).
- `references/auto-visual-sourcing.md` · `mode-routing.md` · `design-system.md` · `story-schema.md` · `content-and-layouts.md` · `story-components.md` · `quality-checklist.md` · `example-story.json`.
