#!/usr/bin/env python3
"""Small inspection and export CLI for MeasureFirst mapping projects."""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

import core
from adapter_beacon9 import Beacon9Adapter


def _adapter(root: Path | None) -> Beacon9Adapter | None:
    candidates = [root] if root else []
    if os.environ.get("BEACON9_ROOT"):
        candidates.append(Path(os.environ["BEACON9_ROOT"]))
    repo = Path(__file__).resolve().parents[2]
    candidates.extend([
        repo / ".cache/beacon9-closeup-work/restored/t02-2d-proef",
        repo / "t02-2d-proef",
        repo.parent / "t02-2d-proef",
    ])
    for candidate in candidates:
        if candidate and (candidate / "project/assets/painted").is_dir():
            return Beacon9Adapter(candidate)
    return None


def _write_json(value: object, output: Path | None) -> None:
    text = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    if output:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)

    projects = commands.add_parser("projects", help="toon bekende read-only adapter-scènes")
    projects.add_argument("--beacon9-root", type=Path)

    export = commands.add_parser("export-beacon9", help="exporteer één scène als onbeoordeeld MeasureFirst-JSON")
    export.add_argument("scene", choices=("T02", "N03", "S04"))
    export.add_argument("--beacon9-root", type=Path)
    export.add_argument("--output", type=Path)

    validate = commands.add_parser("validate", help="voer statische checks uit op een opgeslagen project JSON")
    validate.add_argument("project", type=Path)

    hash_cmd = commands.add_parser("hash", help="bereken de MeasureFirst design-contenthash")
    hash_cmd.add_argument("project", type=Path)

    args = parser.parse_args(argv)
    if args.command == "projects":
        adapter = _adapter(args.beacon9_root)
        if not adapter:
            _write_json({"projects": [], "error": "Geen BEACON9-bron gevonden; geef --beacon9-root op."}, None)
            return 2
        result = []
        for item in adapter.projects():
            item["sourceHash"] = adapter.source_hash(item["key"])
            result.append(item)
        _write_json({"projects": result}, None)
        return 0

    if args.command == "export-beacon9":
        adapter = _adapter(args.beacon9_root)
        if not adapter:
            parser.error("Geen BEACON9-bron gevonden; geef --beacon9-root op.")
        document = adapter.load(args.scene)
        _write_json(core.public_project(document), args.output)
        return 0

    try:
        document = core.ensure_document(core.read_json(args.project))
    except (OSError, ValueError, TypeError, json.JSONDecodeError) as exc:
        print(f"Project kon niet worden gelezen: {exc}", file=sys.stderr)
        return 2

    if args.command == "hash":
        print(core.content_hash(document))
        return 0
    report = core.validate_document(document)
    _write_json(report, None)
    return 0 if report.get("passed") else 1


if __name__ == "__main__":
    raise SystemExit(main())
