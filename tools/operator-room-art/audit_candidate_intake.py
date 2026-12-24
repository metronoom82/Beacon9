#!/usr/bin/env python3
"""Audit expected Operator Room art outputs and unregistered external arrivals.

This is a read-only intake/QA helper. It never changes the manifest or promotes
candidate art to production. Once external PNGs arrive at their exact manifest
paths, use this report and the optional contact sheet before updating the
progress ledger.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json"


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def image_metadata(path: Path) -> dict[str, Any]:
    identify = shutil.which("identify")
    if not identify:
        return {"valid": None, "error": "ImageMagick identify not found"}

    result = subprocess.run(
        [identify, "-format", "%m\t%wx%h\t%[channels]\t%[opaque]\t%b\n", str(path)],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        return {
            "valid": False,
            "error": (result.stderr.strip() or result.stdout.strip() or "identify failed"),
        }

    frames = [line.split("\t") for line in result.stdout.splitlines() if line.strip()]
    if not frames:
        return {"valid": False, "error": "identify returned no image metadata"}

    first = frames[0]
    if len(first) < 5:
        return {"valid": False, "error": f"unexpected identify output: {result.stdout.strip()}"}
    image_format, dimensions, channels, opaque, size = first[:5]
    has_alpha_channel = channels.lower().endswith("a")
    is_opaque = opaque.strip().lower() == "true"
    if has_alpha_channel and not is_opaque:
        alpha_status = "alpha with transparency"
    elif has_alpha_channel and is_opaque:
        alpha_status = "alpha channel, fully opaque"
    else:
        alpha_status = "no alpha channel"

    return {
        "valid": image_format.upper() == "PNG",
        "format": image_format,
        "dimensions": dimensions,
        "channels": channels,
        "opaque": is_opaque,
        "alphaStatus": alpha_status,
        "frames": len(frames),
        "reportedSize": size,
        "error": None if image_format.upper() == "PNG" else f"expected PNG, found {image_format}",
    }


def make_contact_sheet(rows: list[dict[str, Any]], output: Path) -> None:
    montage = shutil.which("montage")
    if not montage:
        raise RuntimeError("ImageMagick montage not found")
    command = [
        montage,
        "-background", "#101820",
        "-fill", "#f0e9d8",
        "-font", "DejaVu-Sans-Bold",
        "-pointsize", "16",
    ]
    for row in rows:
        command.extend(["-label", f"{row['promptId']}  {Path(row['path']).name}", row["path"]])
    command.extend([
        "-thumbnail", "420x300",
        "-tile", "3x",
        "-geometry", "440x350+10+10",
        str(output),
    ])
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or "montage failed")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--contact-sheet",
        action="store_true",
        help="write a labeled sheet of new, present-but-unregistered candidate PNGs",
    )
    parser.add_argument(
        "--all-present",
        action="store_true",
        help="with --contact-sheet, include all present assets rather than only new arrivals",
    )
    args = parser.parse_args()

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    output_root = ROOT / manifest["outputRoot"]
    registered = set(manifest.get("generationProgress", {}).get("generatedPromptIds", []))
    rows: list[dict[str, Any]] = []

    for asset in manifest["assets"]:
        path = output_root / asset["output"]
        present = path.is_file()
        row: dict[str, Any] = {
            "promptId": asset["promptId"],
            "assetId": asset["id"],
            "path": str(path.relative_to(ROOT)),
            "present": present,
            "registered": asset["promptId"] in registered,
        }
        if present:
            row["bytes"] = path.stat().st_size
            row["sha256"] = sha256(path)
            row.update(image_metadata(path))
        rows.append(row)

    present_rows = [row for row in rows if row["present"]]
    new_rows = [row for row in present_rows if not row["registered"]]
    missing_registered = [row for row in rows if row["registered"] and not row["present"]]
    missing_unregistered = [row for row in rows if not row["registered"] and not row["present"]]

    print("Operator Room external candidate intake audit (read-only)")
    print(f"Present: {len(present_rows)}/{len(rows)}; registered in manifest: {len(registered)}")
    print(f"New, present but not yet registered: {len(new_rows)}")
    print(f"Registered files missing: {len(missing_registered)}; remaining paths still empty: {len(missing_unregistered)}")
    print("Candidate assets:")
    for row in rows:
        if not row["present"]:
            state = "REGISTERED FILE MISSING" if row["registered"] else "awaiting"
            print(f"  {row['promptId']} [{state}] {row['path']}")
            continue
        registration = "registered" if row["registered"] else "NEW / UNREGISTERED"
        dimensions = row.get("dimensions", "metadata unavailable")
        alpha = row.get("alphaStatus", row.get("error", "metadata unavailable"))
        validity = "PNG" if row.get("valid") is True else row.get("error", "format unknown")
        print(f"  {row['promptId']} [{registration}] {validity}, {dimensions}, {alpha}, sha256={row['sha256'][:12]}…")
        if row.get("frames", 1) > 1:
            print(f"    WARNING: {row['frames']} frames found; expected a single still image.")

    if missing_registered:
        print("WARNING: manifest ledger references files that are not present.")
    if new_rows:
        print("NOTE: new arrivals are not registered or visually approved. Review before updating the manifest.")

    if args.contact_sheet:
        sheet_rows = present_rows if args.all_present else new_rows
        if not sheet_rows:
            print("No eligible images for a contact sheet; no sheet written.")
        else:
            destination = output_root / "EXTERNAL_INTAKE_CONTACT_SHEET.png"
            try:
                make_contact_sheet(sheet_rows, destination)
            except RuntimeError as error:
                print(f"ERROR: could not build contact sheet: {error}", file=sys.stderr)
                return 2
            print(f"Contact sheet written: {destination.relative_to(ROOT)}")

    # Missing inputs are expected while the external handoff is pending. The
    # report remains successful unless the files directly contradict the ledger.
    return 1 if missing_registered else 0


if __name__ == "__main__":
    raise SystemExit(main())
