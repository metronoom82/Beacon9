#!/usr/bin/env python3
"""Validate references and prompt coverage for the Operator Room art-prep pack."""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json"
PROMPTS = ROOT / "BEACON9_OPERATOR_ROOM_ART_BULK_PROMPTS_V0_1.md"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    prompt_text = PROMPTS.read_text(encoding="utf-8")
    prompt_ids_in_file = set(re.findall(r"^### (P\d{2})\s+—", prompt_text, re.MULTILINE))
    assets = manifest["assets"]
    asset_ids = [asset["id"] for asset in assets]
    if len(asset_ids) != len(set(asset_ids)):
        fail("duplicate image asset id")
    outputs = [asset["output"] for asset in assets]
    if len(outputs) != len(set(outputs)):
        fail("duplicate output path")
    prompt_ids_in_manifest = {asset["promptId"] for asset in assets}
    if prompt_ids_in_manifest != prompt_ids_in_file:
        fail(f"prompt coverage mismatch; manifest={sorted(prompt_ids_in_manifest)}, file={sorted(prompt_ids_in_file)}")
    if len(assets) != manifest["readiness"]["standaloneImagePromptCount"]:
        fail("standalone image prompt count does not match manifest")

    mapping_ref = manifest["sourceMapping"]
    mapping_path = ROOT / mapping_ref["file"]
    if sha256(mapping_path) != mapping_ref["sha256"]:
        fail("source mapping hash changed; refresh manifest and rerun review")
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    actual_scene_ids = [scene["id"] for scene in mapping["scenes"]]
    if actual_scene_ids != mapping_ref["sceneIds"]:
        fail("mapping scene list differs from manifest")
    actual_elements = sum(len(scene["elements"]) for scene in mapping["scenes"])
    actual_devices = sum(len(scene["devices"]) for scene in mapping["scenes"])
    actual_animations = sum(len(scene["animations"]) for scene in mapping["scenes"])
    if (actual_elements, actual_devices, actual_animations) != (
        mapping_ref["elementCount"], mapping_ref["deviceMappingCount"], mapping_ref["reservedAnimationSlots"]
    ):
        fail("mapping counts differ from manifest")

    refs = [manifest["references"]["selectedRoomConcept"], *manifest["references"]["styleImages"]]
    for ref in refs:
        path = ROOT / ref["file"]
        if not path.is_file():
            fail(f"missing durable reference: {ref['file']}")
        if sha256(path) != ref["sha256"]:
            fail(f"reference hash mismatch: {ref['file']}")

    generated = [(asset["promptId"], ROOT / manifest["outputRoot"] / asset["output"]) for asset in assets]
    present_ids = {prompt_id for prompt_id, path in generated if path.is_file()}
    progress = manifest.get("generationProgress")
    if progress and present_ids != set(progress.get("generatedPromptIds", [])):
        fail(f"generated files differ from progress ledger; files={sorted(present_ids)}, ledger={sorted(progress.get('generatedPromptIds', []))}")
    present = len(present_ids)
    print("Operator Room art-pack validation: PASS")
    print(f"Image prompts: {len(prompt_ids_in_file)}; unique candidate outputs: {len(outputs)}")
    print(f"Persistent style/setting references: {len(refs)} verified by SHA-256")
    print(f"Mapping source: {len(actual_scene_ids)} states, {actual_elements} elements, {actual_devices} device mappings, {actual_animations} reserved animations")
    print(f"Generated candidate files currently present: {present}/{len(generated)}")
    if progress:
        prior_cap = progress.get("limitReachedInPriorGenerationAttempt", progress.get("limitReachedThisTurn", False))
        current_cap = progress.get("limitReachedThisTurn", False)
        print(f"Progress ledger: {len(progress['generatedPromptIds'])} generated; {len(progress['remainingPromptIds'])} remaining; cap hit this turn={current_cap}; prior attempt hit cap={prior_cap}")
    print(f"Production readiness: {manifest['readiness']['finalProductionArtReady']} (measurement, model, pixel-scale and runtime gates remain open)")


if __name__ == "__main__":
    main()
