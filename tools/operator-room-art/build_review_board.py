#!/usr/bin/env python3
"""Build the v0.3 concept-vs-mapping review board with ImageMagick.

The art concept and 2D mapping are deliberately shown side by side, never
registered or overlaid. Coordinates are qualitative 720x540 proposal units.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
PROJECT = ROOT / "BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json"
CONCEPT = ROOT / "BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png"
SCHEMATIC = ROOT / "BEACON9_OPERATOR_ROOM_MAPPING_SCHEMATIC_V0_3.png"
BOARD = ROOT / "BEACON9_OPERATOR_ROOM_REVIEW_BOARD_V0_3.png"
CONVERT = shutil.which("convert")

COLORS = {
    "bg": "#0b1520",
    "floor": "#17232e",
    "visible": "#8b9aa1",
    "visible_edge": "#d8c7a5",
    "collision": "#f26b5b",
    "occlusion": "#27c4b4",
    "interaction": "#df82ef",
    "route": "#5bb8ff",
    "animation": "#e6bf58",
    "text": "#e8e4d9",
    "muted": "#aab7be",
    "panel": "#111e2a",
}


def run_convert(args: list[str]) -> None:
    if not CONVERT:
        raise SystemExit("ImageMagick 'convert' is required to render the review board.")
    subprocess.run([CONVERT, *args], check=True)


def get_geometry(scene: dict[str, Any], element_id: str) -> dict[str, Any]:
    for element in scene["elements"]:
        if element.get("id") == element_id:
            return element["geometry"]
    raise KeyError(f"Missing element {element_id!r} in {scene.get('id')}")


def shape_draw(geometry: dict[str, Any], fill: str, stroke: str, width: int = 1) -> str:
    kind = geometry.get("kind")
    if kind == "rect":
        x, y = geometry["x"], geometry["y"]
        x2, y2 = x + geometry["width"], y + geometry["height"]
        shape = f"rectangle {x},{y} {x2},{y2}"
    elif kind == "polygon":
        pts = " ".join(f"{x},{y}" for x, y in geometry["points"])
        shape = f"polygon {pts}"
    elif kind == "segment":
        pts = geometry["points"]
        shape = f"line {pts[0][0]},{pts[0][1]} {pts[1][0]},{pts[1][1]}"
    elif kind == "point":
        x, y = geometry["x"], geometry["y"]
        shape = f"circle {x},{y} {x + 6},{y}"
    else:
        raise ValueError(f"Unsupported geometry kind: {kind!r}")
    return f"fill {fill}; stroke {stroke}; stroke-width {width}; {shape};"


def layer_draws(scene: dict[str, Any], layer: str, fill: str, stroke: str, width: int) -> list[str]:
    return [
        shape_draw(element["geometry"], fill, stroke, width)
        for element in scene["elements"]
        if element.get("layer") == layer
    ]


def build_schematic(document: dict[str, Any]) -> None:
    scene = next(s for s in document["scenes"] if s["id"] == "MCR-IBM5170")
    draw: list[str] = []

    # The map canvas uses the existing relative layout units, not world pixels.
    walk = next(e for e in scene["elements"] if e.get("id") == "walkable-room")
    draw.append(shape_draw(walk["geometry"], COLORS["floor"], "#243644", 1))
    # Sparse stars show only the default viewport layer; this is not a new asset.
    window = get_geometry(scene, "window-space-base")
    wx, wy = int(window["x"]), int(window["y"])
    ww, wh = int(window["width"]), int(window["height"])
    draw.append(f"fill #030916; stroke none; rectangle {wx},{wy} {wx + ww},{wy + wh};")
    for i in range(44):
        # Stable, intentionally sparse sample points in the relative aperture.
        x = wx + 12 + ((i * 79 + i * i * 7) % (ww - 24))
        y = wy + 9 + ((i * 37 + i * i * 3) % (wh - 18))
        r = 1 if i % 7 else 2
        draw.append(f"fill {'#91a9bf' if i % 5 else '#d6c69b'}; stroke none; circle {x},{y} {x+r},{y};")

    # Room surfaces and equipment remain separate map elements in the source JSON.
    for eid in ("window-frame", "desk-visible", "console-service-face", "chair-visible",
                "life-support-screen", "route-screen", "primary-screen", "comms-screen",
                "computer-bay", "control-rail", "task-lamp", "personal-storage"):
        geometry = get_geometry(scene, eid)
        if eid == "window-frame":
            draw.append(shape_draw(geometry, "none", "#91a2ac", 5))
        elif eid == "desk-visible":
            draw.append(shape_draw(geometry, "#485761", COLORS["visible_edge"], 3))
        elif eid == "console-service-face":
            draw.append(shape_draw(geometry, "#273742", "#aeb8b4", 2))
        elif eid == "chair-visible":
            draw.append(shape_draw(geometry, "#34434e", "#aeb8b4", 3))
        elif eid.endswith("screen"):
            draw.append(shape_draw(geometry, "#164d46", "#d3c8b2", 3))
            if geometry.get("kind") == "rect":
                x, y, w, h = (geometry["x"], geometry["y"], geometry["width"], geometry["height"])
                pad = max(3, int(min(w, h) * 0.12))
                draw.append(f"fill #071b1c; stroke #618f7e; stroke-width 1; rectangle {x+pad},{y+pad} {x+w-pad},{y+h-pad};")
                draw.append(f"fill #5bc38a; stroke none; line {x+pad+3},{y+h-pad-4} {x+w-pad-3},{y+pad+4};")
        elif eid == "computer-bay":
            draw.append(shape_draw(geometry, "#b9ad93", "#eee0c2", 2))
        elif eid == "control-rail":
            draw.append(shape_draw(geometry, "#6b706c", "#d4c7aa", 2))
        elif eid == "task-lamp":
            draw.append(shape_draw(geometry, "#be9250", "#f0d090", 2))
        else:
            draw.append(shape_draw(geometry, "#716e63", "#c1b8a1", 2))

    # Thin, translucent review overlays: they describe mapped layers, not approval.
    draw.extend(layer_draws(scene, "occlusion", "rgba(39,196,180,0.16)", COLORS["occlusion"], 2))
    draw.extend(layer_draws(scene, "collision", "none", COLORS["collision"], 2))
    draw.extend(layer_draws(scene, "interaction", "none", COLORS["interaction"], 2))

    # Proposed route samples and reserved ship motion region.
    for route in scene["routes"]:
        pts = " ".join(f"{x},{y}" for x, y in route["points"])
        draw.append(f"fill none; stroke {COLORS['route']}; stroke-width 4; stroke-dasharray 10,7; polyline {pts};")
        for x, y in (route["points"][0], route["points"][-1]):
            draw.append(f"fill {COLORS['route']}; stroke #f2eee3; stroke-width 2; circle {x},{y} {x+5},{y};")
    animation = next(e for e in scene["elements"] if e.get("id") == "window-docking-ship-layer")
    draw.append(f"fill none; stroke {COLORS['animation']}; stroke-width 2; stroke-dasharray 6,5; rectangle {wx},{wy} {wx+ww},{wy+wh};")

    run_convert([
        "-size", "720x540", f"xc:{COLORS['bg']}",
        "-draw", " ".join(draw),
        "-strip", "-depth", "8", str(SCHEMATIC),
    ])


def text_draw(x: int, y: int, text: str, size: int, color: str = "#e8e4d9", bold: bool = False) -> str:
    escaped = text.replace("\\", "\\\\").replace('"', '\\"')
    font = "DejaVu-Sans-Bold" if bold else "DejaVu-Sans"
    return f"fill {color}; font {font}; font-size {size}; text {x},{y} \"{escaped}\";"


def build_board(validation_report: dict[str, Any]) -> None:
    route_checks = validation_report["routeChecks"]
    route_passed = sum(1 for check in route_checks if check["passed"])
    gate_summary = (
        f"Current gate: {len(validation_report['technicalErrors'])} technical errors  |  "
        f"{len(validation_report['measurementIssues'])} measurement/verification items OPEN  |  "
        f"{route_passed}/{len(route_checks)} route samples pass"
    )
    with tempfile.TemporaryDirectory(prefix="beacon9-room-review-") as tmpdir:
        tmp = Path(tmpdir)
        concept_panel = tmp / "concept-panel.png"
        map_panel = tmp / "map-panel.png"
        run_convert([
            str(CONCEPT), "-resize", "1260x940", "-background", COLORS["panel"],
            "-gravity", "center", "-extent", "1280x960", "-strip", str(concept_panel),
        ])
        run_convert([
            str(SCHEMATIC), "-filter", "point", "-resize", "980x735!", "-strip", str(map_panel),
        ])

        W, H = 2520, 1660
        draw = [
            "fill #111d28; stroke #354957; stroke-width 2; roundrectangle 50,180 1405,1535 24,24;",
            "fill #111d28; stroke #354957; stroke-width 2; roundrectangle 1425,180 2470,1535 24,24;",
            text_draw(64, 78, "BEACON 9  /  OPERATOR ROOM", 46, bold=True),
            text_draw(64, 132, "V0.3 REVIEW BOARD  |  SELECTED VISUAL CONCEPT + SEPARATE 2D MAPPING", 23, "#d5e2e7", True),
            text_draw(82, 235, "A  /  CHOSEN SPACE-STYLE CONCEPT", 27, bold=True),
            text_draw(1455, 235, "B  /  IBM START-STATE MAP SCHEMATIC", 27, bold=True),
            text_draw(82, 280, "Selected option 2  |  style/setting/composition reference only", 23, "#e1e9ec", True),
            text_draw(1455, 280, "720 x 540 relative units  |  proposal, not measured", 23, "#e1e9ec", True),
            text_draw(82, 1325, "Large reinforced station viewport; quiet empty-space default; no ship baked in.", 23, "#e8eef0", True),
            text_draw(82, 1370, "This image is not an exact geometry, device-fit, collision, or runtime reference.", 22, "#dbe5e8", True),
            text_draw(1455, 1085, "Layer key: route (blue) | collision (red) | occlusion (teal)", 21, "#e3ecef", True),
            text_draw(1455, 1120, "interaction (violet) | reserved ship aperture (amber)", 21, "#e3ecef", True),
            text_draw(1455, 1185, "FOUR MAPPED STATES", 22, "#e8e4d9", True),
            text_draw(1455, 1220, "IBM PC/AT 5170  |  HP Z800  |  InWin WINBOT", 21, "#e8eef0", True),
            text_draw(1455, 1254, "WINBOT + optional white AW3225QF (Nexuz-only)", 21, "#e8eef0", True),
            text_draw(1455, 1314, "Window base: mostly empty space. Docking ship: separate reserved layer.", 20, "#e3ecef", True),
            text_draw(1455, 1350, "Mullions, aperture mask, timing, path, and all hardware-fit remain OPEN.", 20, "#e3ecef", True),
            text_draw(1455, 1405, "PREP ONLY  |  No production-art or runtime approval implied.", 21, "#f0d16f", True),
            text_draw(64, 1585, gate_summary, 22, "#e7eff1", True),
            text_draw(64, 1625, "Compare visual direction with the separate map; do not read the panels as aligned or to scale.", 20, "#d3dfe3", True),
        ]
        cmd = [
            "-size", f"{W}x{H}", "xc:#0b1118",
            "-draw", " ".join(draw),
            "(", str(concept_panel), ")", "-geometry", "+85+315", "-composite",
            "(", str(map_panel), ")", "-geometry", "+1458+315", "-composite",
            "-strip", "-depth", "8", str(BOARD),
        ]
        run_convert(cmd)


def main() -> None:
    if not PROJECT.is_file() or not CONCEPT.is_file():
        raise SystemExit("Missing v0.3 mapping JSON or selected concept image.")
    document = json.loads(PROJECT.read_text(encoding="utf-8"))
    if len(document.get("scenes", [])) != 4:
        raise SystemExit("Expected the four v0.3 room states.")
    sys.path.insert(0, str(ROOT / "tools" / "mapping-workbench"))
    from core import validate_document
    validation_report = validate_document(document)
    build_schematic(document)
    build_board(validation_report)
    print(f"Wrote {SCHEMATIC.relative_to(ROOT)}")
    print(f"Wrote {BOARD.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
