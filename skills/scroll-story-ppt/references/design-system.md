# Scroll Story PPT Design System (Lime Brutalism Master DNA)

Self-contained visual specification baked directly into `assets/starter/index.html`. All four presentation modes share this exact locked token set — zero external theme files required.

## Color System & Strict Green Discipline (`new-brutalism-light`)

Black, white, and gray carry ~60–70% of every frame; lime carries ~30% as structural/interactive emphasis; yellow carries <=10% as sparse accent; surgical `#141414` dark anchors add contrast on 1–2 key moments. **Never add a third vivid hue (no red, blue, purple, or orange).**

```css
--bg: #f7f7f7;           /* Light neutral gray blueprint backdrop */
--surface: #ffffff;      /* Pure white card & folder paper surface */
--ink: #000000;          /* Headings, structural labels */
--body: #333333;         /* Readable body copy */
--muted: #666666;        /* Secondary metadata */
--border: #000000;       /* Primary structural border */
--accent-light: #c7e97a; /* PRIMARY LARGE FILL (CTA, insight, KPI, highlighter) */
--accent: #84cc16;       /* SMALL POINT ACCENT ONLY (dots, ✦, progress, bullets, scrollbar) */
--accent-soft: #f2fbe0;  /* Soft lime paper tint for featured Bento/tabs */
--accent-deep: #65a30d;  /* Legible dark lime text on light backgrounds */
--yellow: #fde047;       /* Sparse <=10% callout, caption bar, dot */
--yellow-soft: #fef9c3;  /* Alternating soft yellow index-tab tint */
--dark-surface: #141414; /* Surgical high-contrast obsidian anchor & prompt block */
--dark-muted: #b8b8b8;   /* Soft editorial text on dark anchor */
```

## Non-Negotiable Visual Rules

1. **Two-Green Split**:
   - **Soft Lime `#c7e97a` (`--accent-light`)** is mandatory for ALL large green fills: primary CTA buttons, light Key Insight boxes, highlighter strokes, active step pills, and ending ribbons.
   - **Strong Lime `#84cc16` (`--accent`)** is strictly limited to tiny accents: window dots, `✦` active sparkle, bullet dots, progress bar fill, and scrollbar thumb. Never fill large CTA buttons with `#84cc16` + black text.
2. **Mode-Accurate Border Grammar**:
   - **`travel-scroll` (外硬内轻)**: Hard `2px solid #000` + `6px 6px 0 #000` ONLY on the outer canvas, CTA buttons, dark anchors, and chapter rail; airy soft-sage `#dce5ce` inner borders with `12px` corners and zero heavy inner black shadows.
   - **`workbench-scroll` (由外到内彻底粗野)**: Independent floating 3-dot modular workbench windows (`2px solid #000` + `6px 6px 0 #000`) resting directly on the `#f7f7f7` dotted blueprint desk (no nested outer wrapper box); inner cards use `2px solid #000` + `3px 3px 0 #000`.
   - **`slides` (16:9 固定舞台)**: Crisp `2px solid #000` + `5px 5px 0 #000` gallery frame centered on the dotted viewport.
   - **`tab-deck` (物理文件夹)**: Physical hanging-folder silhouette (`2px solid #000`) with a subtle double-sheet stacked paper shadow (`5px 5px 0 #f2fbe0, 7px 7px 0 #000`) and clean `1.5px`/`2px` paper-note cards inside.
3. **Zero-Blur Hard Shadows Only**: Every shadow has **0px blur radius** (`2px`–`7px` solid offset). Zero soft SaaS blur shadows and zero glassmorphism (`backdrop-filter`).
4. **Physical Press Feedback**: Buttons hover-lift `translate(-1px, -1px)` with deeper hard shadow and press down `translate(1px, 1px)` on active.
5. **Cover Purity**: Never overcrowd covers with floating stat stickers or redundant UI hints. Let **Headline + Visual** carry the first impression.
6. **Surgical Dark Anchors (`<= 2` per deck)**: Keep ~90% of the deck bright white/paper light, and intersperse **1–2 `#141414` obsidian moments** (`statement` interlude and/or `tone: "dark"` Key Takeaway `insight` / copyable `prompt`) with white headings and `#c7e97a` lime accents.
7. **Zero Orphan Lines & Zero Orphan Cards**: Semantic `titleLines` on every heading; complete rows (2, 3, 4, or 6 items — never 5 leaving a dangling orphan).

## Typography (Editorial Dual-Font + Poster Numerals)

- **Display headlines**: `'Source Han Sans CN', 'PingFang SC', sans-serif`, weight `900`, tightened tracking `-0.03em`, tight line-height `1.08` so large Chinese headlines look sharp and editorial.
- **Poster numerals & geometric stats**: `'Space Grotesk', 'DIN Alternate', 'Avenir Next', sans-serif` with `font-variant-numeric: tabular-nums` and `-0.04em` tracking for `01`, `24–48h`, `48h`, KPIs, and Bento lead numbers.
- **Restrained editorial serif accent** (ONLY in `travel-scroll` and `tab-deck`, never in `workbench-scroll`): `'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif` selectively on subtitles, section leads, pull-quotes, captions, and colophon signatures (`黑体干脆 + 宋体温润`).
- **Mono stack (eyebrows, tags, prompt code)**: `'JetBrains Mono', 'Space Mono', 'SF Mono', ui-monospace, monospace`.

## Media Rules

- Always use `object-fit: contain` on a pure white `#ffffff` stage. Never crop screenshots, diagrams, or illustrations.
- Local image paths in `story.json` are copied into `<output>/assets/` automatically by `scripts/scaffold_story.py`.
