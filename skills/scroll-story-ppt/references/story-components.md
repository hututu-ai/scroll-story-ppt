# Scroll-Story Component Families

Use components as semantic inserts inside a section, not as a second layout system. A section owns one of the ten layout families (`contrast`, `board`, `bento`, `statement`, `cards`, `split`, `timeline`, `showcase`, `quote`, `checklist`); `modules` add an occasional focused structure after that layout's main body.

The component semantics stay constant while the surface treatment follows the selected mode (`travel-scroll`, `workbench-scroll`, `slides`, or `tab-deck`). `insight` also supports `"tone": "dark"` + `"highlight"` for a surgical `#141414` dark anchor takeaway (keep total dark anchors to 1–2 per deck). Do not port novelty effects merely to fill space.

## Category map

| `kind` | Tutu name | Use for | Distinctive treatment |
|---|---|---|---|
| `insight` | Editorial anchor | one decisive claim or synthesis | white rounded paper with a lime offset edge and short overline |
| `stats` | Proof strip | 2–4 measurable facts | open top/bottom hairlines; one lime number, no dashboard chrome |
| `process` | Story path | 3–5 compact stages | pale-lime ribbon with numbered capsules and semantic arrows |
| `comparison` | Decision pair | exactly two alternatives | neutral paper versus pale-lime paper; equal dimensions |
| `prompt` | Prompt workbench | one copyable prompt, command, or script | three small status dots, compact bar, warm-ink body, copy control |
| `ledger` | Evidence ledger | 2–6 label/value facts | editorial rows with one separator between adjacent entries |
| `capabilities` | Capability map | 3–4 parallel scenarios, services, or supported actions | 3-up or 2×2 soft editorial cards with compact number and meta pill |
| `tags` | Scope tags | 3–8 short themes, boundaries, or takeaways | compact soft-lime/white chips; never a rainbow tag cloud |
| `progress` | Outcome scales | 2–4 scores or completion values | thin hairline track, lime fill, warm-ink label and numeric value |

## JSON recipes

### Editorial anchor (light or surgical dark)

```json
{
  "kind": "insight",
  "tone": "dark",
  "label": "KEY TAKEAWAY",
  "title": "组件不是装饰库存，而是内容走到这里时最合适的表达。",
  "highlight": "最合适的表达",
  "text": "只保留一个真正需要被记住的判断。"
}
```

### Proof strip

```json
{
  "kind": "stats",
  "label": "PROOF",
  "items": [
    {"value": "09", "title": "组件家族", "text": "覆盖主要叙事任务"},
    {"value": "03+", "title": "布局家族", "text": "避免相邻区块复读"},
    {"value": "双端", "title": "真实验收", "text": "桌面与手机"}
  ]
}
```

### Story path

```json
{
  "kind": "process",
  "label": "STORY PATH",
  "items": [
    {"title": "读内容", "text": "确认主线"},
    {"title": "选布局", "text": "安排节奏"},
    {"title": "放证据", "text": "展示真实素材"},
    {"title": "做验收", "text": "检查双端"}
  ]
}
```

### Decision pair

```json
{
  "kind": "comparison",
  "label": "DECISION",
  "items": [
    {"title": "组件堆叠", "text": "页面看起来丰富，但叙事层级互相争抢。", "meta": "不采用"},
    {"title": "语义择用", "text": "每个结构只解决一个具体表达任务。", "meta": "推荐"}
  ]
}
```

### Prompt workbench

```json
{
  "kind": "prompt",
  "label": "PROMPT WORKBENCH",
  "title": "复制后替换自己的内容",
  "code": "请先提炼一条叙事主线，再为相邻章节分配不同布局。",
  "copyLabel": "复制提示词"
}
```

### Evidence ledger

```json
{
  "kind": "ledger",
  "label": "EVIDENCE LEDGER",
  "items": [
    {"title": "外层", "text": "一张连续画布", "meta": "2px 暖墨边框"},
    {"title": "内层", "text": "柔和内容结构", "meta": "圆角、细线、轻阴影"},
    {"title": "导航", "text": "独立章节轨道", "meta": "桌面右侧"}
  ]
}
```

Use `ledger` only when each row behaves like a record: a stable label, one factual value or description, and optional evidence/meta. It is not a generic three-column table. If the label asks “可以支持什么”“可以做什么”“适用哪些场景” or the items are parallel services/actions, use `capabilities`.

### Capability map

```json
{
  "kind": "capabilities",
  "label": "学生层可以支持什么",
  "items": [
    {"title": "学生谈话", "text": "怎么谈、该关注什么", "meta": "个体支持"},
    {"title": "家校沟通", "text": "信息应该怎样表达", "meta": "沟通建议"},
    {"title": "问题处理", "text": "判断原因与后续行动", "meta": "决策辅助"},
    {"title": "班级管理", "text": "组织、考勤与整体观察", "meta": "持续记录"}
  ]
}
```

Use exactly three or four concise items. Three items form one balanced row on desktop; four items form a 2×2 map. Every item needs a short audience-facing title and one action-oriented sentence. Put `meta` inside the card as a compact category pill; never detach it into a far-right table column.

### Scope tags

```json
{
  "kind": "tags",
  "label": "STORY MATERIALS",
  "items": [
    {"title": "文章"},
    {"title": "逐字稿"},
    {"title": "产品介绍"},
    {"title": "比赛项目"},
    {"title": "真实截图"}
  ]
}
```

When the tags are meant to compare concrete visual directions, add `skill`, `caption`, and either one `src`/`alt` pair or an `images` array to every item. The same `tags` module then becomes a deterministic visual-reference gallery: the chips act as tabs, the first sample is visible on load, and clicking a chip swaps the contained sample set and explanation without cropping it.

Choose the sample set by orientation. A landscape result uses one large `src`. A portrait result uses exactly two items in `images`, shown side by side on desktop and mobile. The two portrait samples must be genuinely different outputs; never duplicate one file merely to fill the stage.

```json
{
  "kind": "tags",
  "label": "VISUAL REFERENCES",
  "items": [
    {
      "title": "生活方式海报",
      "skill": "source-skill · 真实生成",
      "images": [
        {"src": "assets/reference-lifestyle-a.png", "alt": "准确描述第一张竖向样片"},
        {"src": "assets/reference-lifestyle-b.png", "alt": "准确描述第二张竖向样片"}
      ],
      "caption": "说明两张样片如何稳定复现同一套视觉语言。"
    }
  ]
}
```

### Outcome scales

```json
{
  "kind": "progress",
  "label": "QUALITY CHECK",
  "items": [
    {"title": "语义断行", "value": 100, "meta": "无孤字"},
    {"title": "素材完整", "value": 100, "meta": "不裁切"},
    {"title": "双端布局", "value": 90, "meta": "待发布复查"}
  ]
}
```

## Selection rules

- Use zero to two modules per section and normally no more than four across a long-form story. More than five should be treated as a component-shelf smell.
- Do not repeat the same module kind inside one section.
- Do not add a module that paraphrases the section body. It must encode a different relationship: decision, evidence, sequence, boundary, or action.
- Keep one strong module in a typical viewport. `prompt` and `section.frame: "workbench"` share the same three-dot browser language; use at most two such moments across the entire story.
- Use `stats` for evidence, not decorative numbers. Use `progress` only when a value or status can be defended.
- Use `capabilities` for parallel “what this supports/does” scenarios. Do not use `ledger` for capability inventories, service menus, role responsibilities, or use-case lists.
- Keep `tags` short. A sentence belongs in body copy or the optional visual-gallery caption, not inside a chip.
- A visual-reference gallery needs 3–6 items. Every item must have real local or remote media, a truthful source/Skill label, useful alt text, and a one-sentence distinction. Portrait samples use exactly two different images; landscape samples use one. Do not call a direction sample “Skill 真实生成” unless that Skill was actually installed and executed.
- Prefer `ledger` over a dense table only for factual records. Prefer `capabilities` for 3–4 parallel actions or scenarios. Prefer `comparison` over two unrelated cards only when the two items answer the same decision.

## Source boundary

The component library defines semantic families whose surfaces route cleanly through the chosen mode: `travel-scroll` softens inner frames while keeping an outer hard frame, `workbench-scroll` renders independent brutalist workbench windows, `slides` composes them into 16:9 arguments, and `tab-deck` reveals them step by step inside a physical hanging folder. Typography follows the locked dual-font + poster-numeral stack in `design-system.md` with bundled offline-safe Chinese sans fallbacks.
