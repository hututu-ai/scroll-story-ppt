#!/usr/bin/env python3
"""Create (and optionally verify) a standalone, deterministic scroll-story presentation from story JSON."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path


MEDIA_KEYS = {"image", "media", "src", "avatar", "logo"}
MODES = ("travel-scroll", "workbench-scroll", "slides", "tab-deck", "continuous", "browser-tabs", "step-deck")
THEMES = ("new-brutalism-light", "tutu-editorial-lime", "lime-brutal", "editorial-pink")


def unique_destination(directory: Path, name: str) -> Path:
    candidate = directory / name
    if not candidate.exists():
        return candidate
    stem, suffix = candidate.stem, candidate.suffix
    index = 2
    while True:
        candidate = directory / f"{stem}-{index}{suffix}"
        if not candidate.exists():
            return candidate
        index += 1


def copy_media(value: object, key: str, source_dir: Path, asset_dir: Path, cache: dict[Path, str]) -> object:
    if isinstance(value, dict):
        return {child_key: copy_media(child, child_key, source_dir, asset_dir, cache) for child_key, child in value.items()}
    if isinstance(value, list):
        return [copy_media(child, key, source_dir, asset_dir, cache) for child in value]
    if key not in MEDIA_KEYS or not isinstance(value, str) or not value.strip():
        return value
    raw = value.strip()
    if raw.startswith(("http://", "https://", "data:", "./assets/")):
        return raw
    source = Path(raw).expanduser()
    if not source.is_absolute():
        source = source_dir / source
    source = source.resolve()
    if not source.is_file():
        return raw
    if source in cache:
        return cache[source]
    destination = unique_destination(asset_dir, source.name)
    shutil.copy2(source, destination)
    rendered = f"./assets/{destination.name}"
    cache[source] = rendered
    return rendered


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("story", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--mode", choices=MODES, help="Override meta.mode: travel-scroll, workbench-scroll, slides, or tab-deck.")
    parser.add_argument("--theme", choices=THEMES, help="Override meta.theme (default: new-brutalism-light).")
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--allow-missing-media", action="store_true")
    parser.add_argument("--verify", action="store_true", help="Run scripts/verify_render.mjs immediately after scaffolding.")
    parser.add_argument("--screenshots", type=Path, help="Optional screenshot directory when --verify is set.")
    args = parser.parse_args()

    story = args.story.resolve()
    output = args.output.resolve()
    skill_root = Path(__file__).resolve().parent.parent
    template = skill_root / "assets" / "starter"
    validator = Path(__file__).with_name("validate_story.py")
    verifier = Path(__file__).with_name("verify_render.mjs")

    validate_cmd = [sys.executable, "-B", str(validator), str(story)]
    if args.mode:
        validate_cmd.extend(["--mode", args.mode])
    if args.allow_missing_media:
        validate_cmd.append("--allow-missing-media")
    result = subprocess.run(validate_cmd, check=False)
    if result.returncode:
        return result.returncode

    if output.exists() and any(output.iterdir()) and not args.overwrite:
        print(f"ERROR: Output folder is not empty: {output}")
        print("Use --overwrite only after confirming existing files may be replaced.")
        return 2

    data = json.loads(story.read_text(encoding="utf-8"))
    meta = data.setdefault("meta", {})
    if args.mode:
        meta["mode"] = args.mode
    if args.theme:
        meta["theme"] = args.theme
    elif not meta.get("theme"):
        meta["theme"] = "new-brutalism-light"

    if output.exists() and args.overwrite:
        shutil.rmtree(output)
    shutil.copytree(template, output)
    asset_dir = output / "assets"
    asset_dir.mkdir(exist_ok=True)
    data = copy_media(data, "", story.parent, asset_dir, {})
    payload = "window.STORY_DATA = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
    (output / "story-data.js").write_text(payload, encoding="utf-8")
    index_path = output / "index.html"
    print(f"OK: created {index_path} (mode={meta.get('mode', 'travel-scroll')}, theme={meta.get('theme')})")

    if args.verify:
        node_bin = shutil.which("node")
        if not node_bin:
            print("ERROR: --verify requires Node.js (v22+) in PATH.")
            return 3
        verify_cmd = [node_bin, str(verifier), str(index_path)]
        if args.screenshots:
            verify_cmd.extend(["--screenshots", str(args.screenshots.resolve())])
        v_res = subprocess.run(verify_cmd, check=False)
        return v_res.returncode

    return 0


if __name__ == "__main__":
    sys.exit(main())
