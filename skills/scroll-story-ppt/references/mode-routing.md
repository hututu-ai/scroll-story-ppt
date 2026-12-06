# Four Presentation Modes

One portable `story.json` content model powers four locked presentation modes. Switch modes with `meta.mode` or `--mode <mode>` on `scripts/scaffold_story.py` — never rewrite the HTML/CSS engine by hand.

## 1. `travel-scroll` — 轻野杂志长卷（默认长页 · 外硬内轻）

Use for long-form reading, product explainers, portfolios, essays, and shareable web articles.

- Calm warm-paper backdrop (`#fafbf8`, no dot grid) and one continuous vertical editorial frame; chapters grow naturally with content (never forced to `100svh`).
- **Outer hard / inner light contrast**: ONLY the outer canvas (`2px solid #000`, `6px 6px 0 #000`), primary CTA, dark anchors, and chapter rail carry heavy black frames; inside, cards use soft-sage borders (`#dce5ce`), gentle `12px` corners, circular pill section numbers, and zero heavy inner black shadows.
- **Editorial typography & sticky timeline**: Restrained Songti serif leads/captions paired with tightened bold sans headlines; desktop `timeline` chapters use an editorial 2-column split (sticky title on left + crisp timeline cards on right) to eliminate right-side dead whitespace.
- **Collapsible desktop chapter rail (`>= 1101px`)**: Click `收起 ›` or press `M` to collapse the right rail into a compact vertical `● 目录 01/08` pill while smoothly re-centering the main canvas. Below `1100px`, the rail hides completely with zero empty gutter.

## 2. `workbench-scroll` — 粗野窗口长卷（由外到内彻底粗野 · 模块化工作台）

Use for tool tutorials, build logs, process breakdowns, and technical guides.

- Dotted `#f7f7f7` blueprint backdrop with **independent modular 3-dot workbench windows** (`2px solid #000`, `6px 6px 0 #000`) stacked with crisp `36px` desk gaps — zero nested "box-inside-box" clutter.
- Pure grotesque sans + geometric display numerals + monospace eyebrows (no serif — strictly utilitarian workshop character), boxed lede, `#fde047` yellow cover caption bar, `#141414` dark prompt/statement blocks, and `#000` bottom status bar.
- Shares the same **collapsible** desktop right chapter rail (`收起 ›` / `M`) and responsive `<= 1100px` reflow as `travel-scroll`.

## 3. `slides` — 极简宽屏 PPT（16:9 固定舞台）

Use for live talks, competition pitches, and speaker-paced presentations.

- Gallery-pure fixed 16:9 white stage (`2px solid #000`, `5px 5px 0 #000`) centered over a dotted `#f7f7f7` canvas, with a quiet borderless top-left deck label.
- Horizontal snap paging via buttons, `ArrowLeft` / `ArrowRight`, `PageUp` / `PageDown`, and `Space`.
- `statement` sections with `"tone": "dark"` transform the entire 16:9 stage into a dramatic `#141414` obsidian keynote screen.
- Automatic overflow protection:
  - `timeline` with `> 3` items splits into chunks of 3 per slide (`01 / 02`).
  - `cards`, `bento`, or `checklist` with `> 4` items splits into chunks of 4 per slide.
  - Every item in `section.modules` becomes its own clean continuation slide.

## 4. `tab-deck` — 复古文件夹（录屏口播 / 教程拆解）

Use for screen-recording tutorials, video courseware, concept explainers, and step-by-step walkthroughs.

- Centered 16:9 **physical hanging-folder silhouette** (`2px solid #000`) with subtle **stacked cardstock paper depth** (`5px 5px 0 #f2fbe0, 7px 7px 0 #000`) resting on a soft lime polka-dot desk backdrop (`#f3f7ec`).
- **Top Folder Ear + Sticking-Out Index Tabs**: Left ~21% is a pure-white rounded shoulder ear with 3 outlined dots (`#fde047`, `#c7e97a`, `#84cc16`) fused seamlessly into the body; right ~79% holds alternating pale-lime (`#f2fbe0`) and pale-yellow (`#fef9c3`) index tabs (`• 封面`, `01 ...`). **The active tab rises in pure `#ffffff` and erases its bottom seam to merge physically into the folder sheet below.**
- **Pure Cover**: Left headline + 2-line Songti intro + single CTA; right generous unobstructed illustration — zero floating stat cards or clutter.
- **Progressive Step Reveal**:
  - Inline top-left `01/02/03` breadcrumb strip (active step highlighted in `#c7e97a`).
  - Two-column content pages reveal right-side cards one by one (`→`/`Space`) with a `#84cc16` `✦` sparkle on the active card; supports asymmetric `bento` grids, `#141414` dark anchor cards, clean hairline bullet points, and centered `statement` manifesto screens.
  - `timeline` and `ending` render as a horizontal connected flow (`01 → 02 → 03 → ...`) revealing step by step.
- **Whisper-Quiet Footer & Shortcuts**: Bottom-left Songti colophon signature + subtle bottom-right controls (`1/3`, `展开本页`, `←`, `下一步 →`); supports `→`/`Space`/`←`/`A` and `?tab=N&step=all`.

## Selection Rule

- Screen-recording tutorial / step-by-step explainer → `tab-deck`
- Live speaker controls 16:9 slides → `slides`
- Procedural tool guide / build log → `workbench-scroll`
- Editorial article / product story (default) → `travel-scroll`
