#!/usr/bin/env python3
"""Validate scroll-story-ppt JSON strictly before scaffolding.

Enforces schema integrity, orphan-line prevention, copy-density budgets,
dark-anchor restraint (<=2 per deck), layout rhythm, and local media existence.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


LAYOUTS = {"contrast", "cards", "bento", "split", "timeline", "showcase", "quote", "statement", "checklist", "board"}
MODULE_KINDS = {"insight", "stats", "process", "comparison", "prompt", "ledger", "capabilities", "tags", "progress"}
THEMES = {"new-brutalism-light", "tutu-editorial-lime", "lime-brutal", "editorial-pink"}
MODES = {"travel-scroll", "workbench-scroll", "slides", "tab-deck", "continuous", "browser-tabs", "step-deck"}
TONES = {"dark", "light", "lime"}
MEDIA_KEYS = {"image", "media", "src", "avatar", "logo"}
HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
CAPABILITY_HINT = re.compile(r"支持什么|可以支持|可以做什么|能做什么|适用场景|应用场景|服务内容|能力清单|职责|用途")


def load(path: Path) -> dict:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ValueError(f"File not found: {path}") from None
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}") from None
    if not isinstance(value, dict):
        raise ValueError("Top-level JSON value must be an object")
    return value


def text(value: object) -> str:
    return value.strip() if isinstance(value, str) else ""


def validate_title_lines(group: dict, prefix: str, errors: list[str], warnings: list[str]) -> None:
    lines = group.get("titleLines")
    title = text(group.get("title"))
    if lines is None:
        if len(title) > 12:
            warnings.append(
                f"{prefix}.title is long ({len(title)} chars); add semantic titleLines to guarantee zero orphan lines"
            )
        return
    if not isinstance(lines, list) or not lines:
        errors.append(f"{prefix}.titleLines must be a non-empty array when provided")
        return
    if len(lines) > 3:
        errors.append(f"{prefix}.titleLines has {len(lines)} lines; keep display headlines to 1–3 semantic lines")
        return
    cleaned = [text(line) for line in lines]
    if any(not line for line in cleaned):
        errors.append(f"{prefix}.titleLines cannot contain empty lines")
        return
    if max(map(len, cleaned)) > 11:
        warnings.append(
            f"{prefix}.titleLines contains a phrase longer than 11 chars; tighten phrasing to avoid crowding at 1366px/390px"
        )
    final_phrase = re.sub(r"[\s，。！？、：；,.!?:;（）()《》〈〉\-—]+", "", cleaned[-1])
    if len(final_phrase) <= 2:
        errors.append(
            f"{prefix}.titleLines ends with an orphan phrase (<=2 chars): {cleaned[-1]!r} — rebalance words across lines"
        )


def validate_nav_label(group: dict, prefix: str, mode: str, warnings: list[str]) -> None:
    label = text(group.get("navLabel"))
    max_len = 6 if mode in {"tab-deck", "browser-tabs", "step-deck"} else 8
    if not label:
        warnings.append(f"{prefix}.navLabel is empty; add a compact 2–{max_len} character label")
    elif len(label) > max_len:
        warnings.append(
            f"{prefix}.navLabel is long ({len(label)} chars); keep within {max_len} chars for clean tabs/chapter rail"
        )


def iter_media(value: object, key: str = ""):
    if isinstance(value, dict):
        for child_key, child_value in value.items():
            yield from iter_media(child_value, child_key)
    elif isinstance(value, list):
        for child in value:
            yield from iter_media(child, key)
    elif key in MEDIA_KEYS and isinstance(value, str) and value.strip():
        yield value.strip()


def validate_module(module: object, prefix: str, errors: list[str], warnings: list[str]) -> tuple[str, int]:
    if not isinstance(module, dict):
        errors.append(f"{prefix} must be an object")
        return "", 0
    kind = text(module.get("kind"))
    if kind not in MODULE_KINDS:
        errors.append(f"{prefix}.kind must be one of: {', '.join(sorted(MODULE_KINDS))}")
        return kind, 0
    dark_hits = 0
    tone = text(module.get("tone"))
    if tone:
        if tone not in TONES:
            errors.append(f"{prefix}.tone must be one of: {', '.join(sorted(TONES))}")
        elif tone == "dark":
            dark_hits += 1
    label = text(module.get("label"))
    if len(label) > 24:
        warnings.append(f"{prefix}.label is long; keep module overlines compact")
    if kind == "insight":
        if not text(module.get("title")):
            errors.append(f"{prefix}.title is required for insight")
        if len(text(module.get("title"))) > 48:
            warnings.append(f"{prefix}.title is long; keep an editorial anchor to one memorable statement")
        return kind, dark_hits
    if kind == "prompt":
        if not text(module.get("code")):
            errors.append(f"{prefix}.code is required for prompt")
        if len(text(module.get("copyLabel"))) > 10:
            warnings.append(f"{prefix}.copyLabel is long; keep copy action compact")
        return kind, dark_hits

    module_items = module.get("items")
    if not isinstance(module_items, list):
        errors.append(f"{prefix}.items must be an array for {kind}")
        return kind, dark_hits
    limits = {
        "stats": (2, 4),
        "process": (3, 5),
        "comparison": (2, 2),
        "ledger": (2, 6),
        "capabilities": (3, 4),
        "tags": (3, 8),
        "progress": (2, 4),
    }
    minimum, maximum = limits[kind]
    if not minimum <= len(module_items) <= maximum:
        errors.append(f"{prefix}.items must contain {minimum}–{maximum} items for {kind}")
    for item_index, item in enumerate(module_items):
        item_prefix = f"{prefix}.items[{item_index}]"
        if not isinstance(item, dict):
            errors.append(f"{item_prefix} must be an object")
            continue
        if not text(item.get("title")) and kind != "stats":
            errors.append(f"{item_prefix}.title is required")
        if kind == "stats" and not text(item.get("value")):
            errors.append(f"{item_prefix}.value is required for stats")
        if kind == "capabilities" and not text(item.get("text")):
            errors.append(f"{item_prefix}.text is required for capabilities")
        if kind == "progress":
            value = item.get("value")
            if not isinstance(value, (int, float)) or isinstance(value, bool) or not 0 <= value <= 100:
                errors.append(f"{item_prefix}.value must be a number from 0 to 100")
        if kind == "tags":
            if len(text(item.get("title"))) > 10:
                warnings.append(f"{item_prefix}.title is long; tags should remain compact")
            images = item.get("images")
            if images is not None:
                if not isinstance(images, list) or not 1 <= len(images) <= 2:
                    errors.append(f"{item_prefix}.images must contain 1 landscape or 2 portrait images")
                else:
                    for img_idx, image in enumerate(images):
                        img_prefix = f"{item_prefix}.images[{img_idx}]"
                        if not isinstance(image, dict) or not text(image.get("src")):
                            errors.append(f"{img_prefix}.src is required")
            elif item.get("src") is not None and not text(item.get("src")):
                errors.append(f"{item_prefix}.src must be a non-empty string")
    if kind == "ledger":
        semantic_text = " ".join([label, text(module.get("title")), text(module.get("text"))])
        if CAPABILITY_HINT.search(semantic_text):
            errors.append(f"{prefix} describes parallel actions/use cases; use kind 'capabilities' instead of 'ledger'")
    return kind, dark_hits


def validate(
    data: dict,
    source: Path,
    allow_missing_media: bool = False,
    mode_override: str | None = None,
) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    meta = data.get("meta")
    hero = data.get("hero")
    ending = data.get("ending")
    sections = data.get("sections")

    if not isinstance(meta, dict):
        errors.append("meta must be an object")
        meta = {}
    if not isinstance(hero, dict):
        errors.append("hero must be an object")
        hero = {}
    if not isinstance(ending, dict):
        errors.append("ending must be an object")
        ending = {}
    if not isinstance(sections, list):
        errors.append("sections must be an array")
        sections = []

    theme = text(meta.get("theme")) or "new-brutalism-light"
    if theme not in THEMES:
        errors.append(f"meta.theme must be one of: {', '.join(sorted(THEMES))}")
    primary = text(meta.get("primary"))
    if primary and not HEX.match(primary):
        errors.append("meta.primary must be a six-digit HEX color such as #84CC16")
    mode = text(mode_override) or text(meta.get("mode")) or "travel-scroll"
    if mode not in MODES:
        errors.append(f"meta.mode must be one of: {', '.join(sorted(MODES))}")

    for group_name, group in (("hero", hero), ("ending", ending)):
        if not text(group.get("title")):
            errors.append(f"{group_name}.title is required")
        lede = text(group.get("lede"))
        if not lede:
            warnings.append(f"{group_name}.lede is empty")
        elif len(lede) > 95:
            warnings.append(f"{group_name}.lede is long ({len(lede)} chars); tighten to <=80 chars for clean framing")
        validate_title_lines(group, group_name, errors, warnings)
        validate_nav_label(group, group_name, mode, warnings)

    facts = hero.get("facts")
    if facts is not None:
        if not isinstance(facts, list) or len(facts) != 3:
            errors.append("hero.facts must be an array of exactly three summaries when provided")
        else:
            for index, fact in enumerate(facts):
                prefix = f"hero.facts[{index}]"
                if not isinstance(fact, dict):
                    errors.append(f"{prefix} must be an object")
                    continue
                if not text(fact.get("label")) or not text(fact.get("value")):
                    errors.append(f"{prefix} requires both value and label")
                if len(text(fact.get("label"))) > 8:
                    warnings.append(f"{prefix}.label is long; keep within 8 characters")

    if len(sections) < 3:
        errors.append("Use at least 3 sections so the presentation has a real narrative arc")
    if mode in {"tab-deck", "browser-tabs", "step-deck"} and len(sections) > 7:
        warnings.append(
            f"tab-deck has {len(sections)} chapters ({len(sections) + 2} tabs); 4–7 chapters keeps folder tabs crisp"
        )
    elif len(sections) > 8:
        warnings.append("More than 8 sections may feel repetitive; consider merging thin sections")

    seen: set[str] = set()
    previous_layout = ""
    layout_families: set[str] = set()
    cards_count = 0
    module_total = 0
    prompt_count = 0
    dark_anchors = 0

    for index, section in enumerate(sections, start=1):
        prefix = f"sections[{index - 1}]"
        if not isinstance(section, dict):
            errors.append(f"{prefix} must be an object")
            continue
        section_id = text(section.get("id"))
        if not section_id:
            errors.append(f"{prefix}.id is required")
        elif section_id in seen:
            errors.append(f"Duplicate section id: {section_id}")
        else:
            seen.add(section_id)
        title = text(section.get("title"))
        if not title:
            errors.append(f"{prefix}.title is required")
        elif len(title) > 30:
            warnings.append(f"{prefix}.title is long ({len(title)} chars); shorten or split")
        lead = text(section.get("lead"))
        if len(lead) > 85:
            warnings.append(f"{prefix}.lead is long ({len(lead)} chars); keep to 1–2 concise sentences")
        validate_title_lines(section, prefix, errors, warnings)
        validate_nav_label(section, prefix, mode, warnings)

        layout = text(section.get("layout"))
        if layout not in LAYOUTS:
            errors.append(f"{prefix}.layout must be one of: {', '.join(sorted(LAYOUTS))}")
        else:
            layout_families.add(layout)
            if layout == previous_layout:
                errors.append(f"Adjacent sections cannot repeat layout '{layout}' ({index - 1} and {index})")
            previous_layout = layout
            if layout == "cards":
                cards_count += 1

        variant = text(section.get("variant"))
        if variant and variant != "bento":
            errors.append(f"{prefix}.variant must be 'bento' when provided")

        tone = text(section.get("tone"))
        if tone:
            if tone not in TONES:
                errors.append(f"{prefix}.tone must be one of: {', '.join(sorted(TONES))}")
            elif tone == "dark":
                dark_anchors += 1

        frame = text(section.get("frame"))
        if frame and frame != "workbench":
            errors.append(f"{prefix}.frame must be 'workbench' when provided")

        items = section.get("items", [])
        if not isinstance(items, list):
            errors.append(f"{prefix}.items must be an array")
            items = []

        for item_idx, item in enumerate(items):
            if not isinstance(item, dict):
                continue
            item_prefix = f"{prefix}.items[{item_idx}]"
            item_tone = text(item.get("tone"))
            if item_tone:
                if item_tone not in TONES:
                    errors.append(f"{item_prefix}.tone must be one of: {', '.join(sorted(TONES))}")
                elif item_tone == "dark":
                    dark_anchors += 1
            item_text = text(item.get("text"))
            if len(item_text) > 95:
                warnings.append(
                    f"{item_prefix}.text is long ({len(item_text)} chars); keep <=70 chars so 16:9 slides/tab-deck never crowd"
                )

        if layout == "contrast" and len(items) != 2:
            errors.append(f"{prefix}.items must contain exactly 2 items for contrast layout")
        elif layout in {"cards", "bento"}:
            if len(items) < 2 or len(items) > 6:
                errors.append(f"{prefix}.items must contain 2–6 items for {layout} layout")
            elif len(items) == 5:
                warnings.append(
                    f"{prefix} has 5 items which leaves an orphan cell on a 2-col/bento grid; use 3 or 4 items"
                )
        elif layout == "statement":
            if items:
                warnings.append(f"{prefix}.items is ignored by statement layout; keep statement pure typography")
            if len(text(section.get("stat"))) > 12:
                warnings.append(f"{prefix}.stat is long; keep giant poster stat concise (e.g. '48h', '3×', '0→1')")
        elif layout == "timeline":
            if len(items) < 3 or len(items) > 6:
                errors.append(f"{prefix}.items must contain 3–6 items for timeline layout")
        elif layout == "checklist":
            if len(items) < 2 or len(items) > 6:
                errors.append(f"{prefix}.items must contain 2–6 items for checklist layout")
        elif layout == "split":
            if not text(section.get("media")):
                errors.append(f"{prefix}.media is required for split layout")
            if not items:
                errors.append(f"{prefix}.items must contain at least 1 explanatory point for split layout")
        elif layout == "showcase":
            if not text(section.get("media")) and not isinstance(section.get("gallery"), list):
                errors.append(f"{prefix} requires media or gallery for showcase layout")
        elif layout == "board":
            if len(items) != 2:
                errors.append(f"{prefix}.items must contain exactly 2 panels for board layout")
            for item_idx, item in enumerate(items):
                item_prefix = f"{prefix}.items[{item_idx}]"
                if not isinstance(item, dict):
                    errors.append(f"{item_prefix} must be an object")
                    continue
                points = item.get("points", [])
                if not isinstance(points, list) or not 2 <= len(points) <= 4:
                    errors.append(f"{item_prefix}.points must contain 2–4 short explanation steps for board")
                elif any(not text(p) for p in points):
                    errors.append(f"{item_prefix}.points cannot contain empty values")

        if "steps" in section and section["steps"] is not None:
            if not isinstance(section["steps"], list):
                errors.append(f"{prefix}.steps must be an array of step labels when provided")
        if "tags" in section and section["tags"] is not None:
            if not isinstance(section["tags"], list) or len(section["tags"]) > 5:
                errors.append(f"{prefix}.tags must be an array of up to 5 short strings")

        modules = section.get("modules", [])
        if not isinstance(modules, list):
            errors.append(f"{prefix}.modules must be an array when provided")
        else:
            if len(modules) > 2:
                errors.append(f"{prefix}.modules may contain at most 2 story modules")
            module_total += len(modules)
            kinds_here: list[str] = []
            for mod_idx, mod in enumerate(modules):
                kind, mod_dark = validate_module(mod, f"{prefix}.modules[{mod_idx}]", errors, warnings)
                dark_anchors += mod_dark
                if kind:
                    kinds_here.append(kind)
                    if kind == "prompt":
                        prompt_count += 1
            dupes = sorted({k for k in kinds_here if kinds_here.count(k) > 1})
            if dupes:
                errors.append(f"{prefix}.modules repeats module kind(s): {', '.join(dupes)}")

    if len(sections) >= 5 and len(layout_families) < 3:
        errors.append("Pages with 5+ sections must use at least 3 layout families")
    if len(sections) >= 5 and not (layout_families & {"statement", "quote", "bento", "timeline", "board"}):
        warnings.append("Add a statement, bento, timeline, or board section to break uniform card rhythm")
    if cards_count > 2:
        warnings.append("More than 2 cards sections can feel repetitive; convert one into bento, board, or statement")
    if dark_anchors > 3:
        errors.append(
            f"Story uses {dark_anchors} dark anchors; keep to 1–2 max so ~90% of the presentation stays light"
        )
    elif dark_anchors == 3:
        warnings.append("Story uses 3 dark anchors; 1–2 surgical dark moments creates sharper light/dark rhythm")
    if module_total > 4:
        warnings.append(f"Story uses {module_total} modules; normally 4 or fewer keeps focus crisp")
    framed_count = sum(1 for s in sections if isinstance(s, dict) and text(s.get("frame")) == "workbench")
    if framed_count + prompt_count > 3:
        warnings.append("Keep combined workbench frames and prompt blocks to 2–3 max")

    source_dir = source.parent
    for media in iter_media(data):
        if media.startswith(("http://", "https://", "data:")):
            continue
        candidate = Path(media).expanduser()
        if not candidate.is_absolute():
            candidate = source_dir / candidate
        if not candidate.exists():
            msg = f"Local media not found: {media} (resolved: {candidate})"
            if allow_missing_media:
                warnings.append(msg)
            else:
                errors.append(msg)

    return errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("story", type=Path)
    parser.add_argument("--mode", choices=sorted(MODES), help="Optional mode override for mode-specific checks")
    parser.add_argument("--allow-missing-media", action="store_true", help="Downgrade missing local media to warnings")
    args = parser.parse_args()
    try:
        data = load(args.story)
    except ValueError as exc:
        print(f"ERROR: {exc}")
        return 1
    errors, warnings = validate(
        data,
        args.story.resolve(),
        allow_missing_media=args.allow_missing_media,
        mode_override=args.mode,
    )
    for warning in warnings:
        print(f"WARNING: {warning}")
    for error in errors:
        print(f"ERROR: {error}")
    if errors:
        print(f"FAILED: {len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    print(f"OK: story is valid ({len(warnings)} warning(s))")
    return 0


if __name__ == "__main__":
    sys.exit(main())
