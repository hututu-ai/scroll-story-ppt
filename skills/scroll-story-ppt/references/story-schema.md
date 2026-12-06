# Story JSON Schema

Author UTF-8 JSON with this shape. The exact same file renders cleanly across `travel-scroll`, `workbench-scroll`, `slides`, and `tab-deck`.

```json
{
  "meta": {
    "title": "演示标题",
    "author": "作者或品牌名（可选）",
    "issue": "2026 · NO.01",
    "mode": "tab-deck",
    "theme": "new-brutalism-light"
  },
  "hero": {
    "navLabel": "封面",
    "kicker": "核心定位标签",
    "issueTitle": "副标题说明",
    "avatar": "./assets/avatar.png",
    "avatarAlt": "讲师头像",
    "avatarLabel": "作者 · 要点拆解（可选）",
    "eyebrow": "FIELD NOTES · DECK",
    "title": "完整主标题",
    "titleLines": ["主标题第一行", "主标题第二行"],
    "highlight": "关键词",
    "lede": "一句话说明为什么值得继续看（建议 <=80 字）。",
    "image": "./assets/cover-proof.png",
    "imageAlt": "图片证明的事实",
    "imageCaption": "简短图注（长卷/PPT 可见；tab-deck 自动隐藏保持封面纯净）",
    "cta": "开始演示",
    "facts": [
      {"value": "01", "label": "结构固定"},
      {"value": "04", "label": "可选模式"},
      {"value": "100%", "label": "离线可用"}
    ]
  },
  "sections": [
    {
      "id": "why",
      "navLabel": "核心对比",
      "number": "01",
      "eyebrow": "BEFORE / AFTER",
      "layout": "contrast",
      "title": "过去与现在的差别",
      "titleLines": ["过去与现在", "的核心差别"],
      "lead": "一句话讲清这一章的核心判断。",
      "tags": ["触发时机", "操作步骤"],
      "steps": ["过去的做法", "现在的做法"],
      "items": [
        {"title": "过去做法", "text": "简短说明痛点。", "meta": "旧方式"},
        {"title": "现在做法", "text": "简短说明新方式。", "meta": "推荐"}
      ]
    },
    {
      "id": "shift",
      "navLabel": "核心转变",
      "number": "02",
      "eyebrow": "CORE SHIFT",
      "layout": "statement",
      "tone": "dark",
      "stat": "48h",
      "statLabel": "从零到公开路演",
      "title": "真问题比好教程更快让你入门",
      "titleLines": ["真问题比好教程", "更快让你入门"],
      "highlight": "真问题",
      "lead": "一句值得停顿记住的核心判断。",
      "tags": ["真实问题", "公开交付"]
    }
  ],
  "ending": {
    "navLabel": "总结",
    "topLabel": "SUMMARY · READY",
    "eyebrow": "最后记住三件事",
    "title": "从今天开始用起来",
    "titleLines": ["从今天开始", "直接用起来"],
    "highlight": "用起来",
    "lede": "总结核心价值与下一步动作。",
    "cta": "回到封面",
    "nextLabel": "下一期预告",
    "nextTitle": "用一个真实案例从零跑完完整流程",
    "image": "./assets/final-proof.png",
    "imageAlt": "最终成果图",
    "imageCaption": "最终产物",
    "items": [
      {"number": "01", "title": "先定结构", "text": "一页只讲一件事"},
      {"number": "02", "title": "再选模式", "text": "长卷或步进演示"},
      {"number": "03", "title": "自动验收", "text": "零裁切零溢出"}
    ],
    "ribbon": ["整理素材", "生成数据", "一键构建", "自动验收"]
  }
}
```

## Allowed Values

- `meta.mode`:
  - `travel-scroll` (default; alias `continuous`)
  - `workbench-scroll`
  - `slides`
  - `tab-deck` (aliases `browser-tabs`, `step-deck`)
- `meta.theme`:
  - `new-brutalism-light` (default locked Lime Brutalism palette)
  - `tutu-editorial-lime` / `lime-brutal` / `editorial-pink` (opt-in legacy)
- `section.layout` (10 families):
  - `contrast`: exactly 2 items.
  - `board`: exactly 2 logic panels, each with `points` (2–4 short strings) and optional `footer`, plus optional `media`.
  - `bento`: asymmetric editorial grid (3 items → tall featured left + 2 right stacked; 4 items → `7/5 + 5/7` Swiss rhythm). Item 1 automatically receives soft-lime featured treatment and poster-grade numbering; any item can optionally set `"tone": "dark"`.
  - `statement`: dramatic typographic interlude / manifesto screen (no `items`). Supports `stat`, `statLabel`, `titleLines`, `highlight`, `lead`, `tags`, and `tone` (`"dark"` | `"light"` | `"lime"`).
  - `cards`: 2–4 (or 6) symmetric items; avoid 5 to prevent an orphan card. Optional `variant: "bento"`.
  - `split`: requires `media` + 1–3 `items`. Optional `mediaSide`: `"left"` or `"right"`.
  - `timeline`: 3–6 ordered stages.
  - `showcase`: requires `media` or `gallery` (`[{src, alt, caption}]`).
  - `quote`: standalone typographic pull-quote break (`title`, `titleLines`, `lead`).
  - `checklist`: 2–6 items with optional `status: "pending"`.
- `tone` (`"dark"` | `"light"` | `"lime"`):
  - Supported on `statement` sections, individual card/bento `items`, and `insight` modules. Keep total `"tone": "dark"` occurrences to **1–2 per deck**.
- `section.frame`: optional `"workbench"` (in `travel-scroll`, wraps one emphasis section in a 3-dot brutalist frame).
- `section.modules`: optional 0–2 semantic modules (`insight`, `stats`, `process`, `comparison`, `prompt`, `ledger`, `capabilities`, `tags`, `progress`). `insight` supports `"tone": "dark"` + `"highlight"`. See [story-components.md](story-components.md).

## Tool Logos & Auto-Sourced Visual Fields

- `item.logo` & `item.logoAlt`: optional local path to an official product/brand logo (e.g., fetched via `scripts/fetch_visuals.mjs logo`). Renders as a crisp framed logo badge on `cards`, `bento`, `contrast`, `timeline`, `checklist`, `board`, and `tab-deck` cards/steps, and is automatically validated & copied into `<output>/assets/`.
- `section.logos`: optional array of `[{"src": "./assets/logo-ima.png", "name": "ima"}]` tool-logo chips shown cleanly beneath the section lead (scroll/slides/tab-deck).
- Full product/website screenshots (via `scripts/fetch_visuals.mjs screenshot`) and Xiaohei-method IP conceptual illustrations go into `hero.image`, `section.media`, `section.gallery`, or `ending.image`. See [auto-visual-sourcing.md](auto-visual-sourcing.md).

## Optional Personalization & `tab-deck` Enrichments

- `meta.author` and `hero.avatar` are **completely optional** — omit them for brand-neutral presentations.
- `hero.avatarLabel`: optional custom caption beside the avatar in `tab-deck` (defaults to `<author> · 要点拆解` when `author` is present).
- `section.steps`: optional array of short step labels for the top `01/02/03` breadcrumb bar in `tab-deck`.
- `section.tags`: 2–4 short keyword chips shown under the left-column lead in `tab-deck` (and below `statement` copy).
- `ending.nextLabel` & `ending.nextTitle`: shown in the closing tab's "Next Episode / Next Step" strip.
