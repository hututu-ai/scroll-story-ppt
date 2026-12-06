# Quality Checklist

## Automated Gates (Mandatory — Run Before Every Delivery)

Run the one-command pipeline:
```bash
python3 scripts/scaffold_story.py story.json --mode <mode> --output <dir> --overwrite --verify
```
Confirm:
- [ ] `validate_story.py` exits with `0` (`OK: story is valid`, zero errors, dark anchors <= 2).
- [ ] `scaffold_story.py` copies local assets and generates `index.html` + `story-data.js` cleanly.
- [ ] `verify_render.mjs` exits with `0` (`VERIFY PASSED: zero errors, zero clipping, zero overflow, zero contrast bugs`).

## P0 Visual & Structural Sign-Off

- [ ] **Zero ad-hoc CSS hacks**: generated `index.html` is untouched from the locked starter engine.
- [ ] **Color & Dark-Anchor discipline**: default `new-brutalism-light` palette preserved (`#c7e97a` large fills, `#84cc16` tiny accents only, `#fde047` <= 10%, surgical `#141414` dark anchors <= 2 per deck).
- [ ] **Cover purity**: cover spotlights **Headline + Visual** cleanly with zero noisy badges or cramped stat cards.
- [ ] **Zero orphan lines**: every `hero`, `section`, and `ending` uses semantic `titleLines` with no 1–2 char dangling last line.
- [ ] **Zero clipping, overflow, or contrast bugs**: verified at `1440`, `1366`, `1080`, and `390` (including bounding-box viewport clipping and `.is-dark` legibility checks).
- [ ] **Mode integrity**:
  - `travel-scroll`: airy warm-paper editorial interior, sticky 2-col timeline on desktop, collapsible right chapter rail (`收起 ›` / `M`), zero right gutter on `<= 1100px`.
  - `workbench-scroll`: independent floating 3-dot modular workbench windows on dotted `#f7f7f7` desk (no nested outer box), collapsible right chapter rail, `#000` bottom status bar.
  - `slides`: gallery-pure 16:9 stages with zero vertical overflow, auto-paginated timelines (>3), cards/bento (>4), and continuation modules.
  - `tab-deck`: 16:9 physical hanging folder with stacked paper shadow, seamless rising active tab, pure cover, crisp hairline bullet lists, `→`/`Space` step reveal, clean mobile `390px` fit with zero right-edge clipping.
- [ ] **Media fidelity & auto-visual sourcing**: all images & brand logos load (`naturalWidth > 0`) with `object-fit: contain` on pure white stages; real tools mentioned in transcripts carry authentic official logos/screenshots (`scripts/fetch_visuals.mjs`, zero hallucinated fake logos), and generated Xiaohei-method IP illustrations have clean `#ffffff` backgrounds with accurate Chinese labels.
- [ ] **Offline portability**: `<output>/index.html` opens directly via `file://` without a server or network.
