#!/usr/bin/env python3
"""MeasureFirst: portable mapping documents and a fail-closed review gate.

This module deliberately contains no art generator, game launcher, runtime apply,
AI client, or network access.  Adapters import source data; the server stores
isolated drafts.  Static checks are evidence for review, not runtime certification.
"""
from __future__ import annotations

import copy
import hashlib
import json
import math
import re
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

FORMAT = "measurefirst.project"
SCHEMA_VERSION = 1
TOOL_VERSION = "0.2.0"
LAYERS = (
    ("walk", "Loopvlak", "#69a9ff"),
    ("collision", "Collision", "#ff8066"),
    ("visible", "Zichtbaar vlak", "#e7c36b"),
    ("occlusion", "Occlusie", "#55d6c2"),
    ("interaction", "Interactie", "#d98cff"),
    ("device", "Apparaat", "#8ea7ff"),
    ("camera", "Close-up / camera", "#ffbd66"),
    ("animation", "Animatie", "#ff7eb6"),
    ("reference", "Referentie", "#9aa8b2"),
)
LAYER_IDS = {x[0] for x in LAYERS}
PART_TYPES = ("screen", "lcd", "button", "knob", "meter", "lamp", "port", "label", "vent", "other")
ANIMATION_TYPES = ("flicker", "smoke", "movement", "screen", "door", "other")
CHECKLIST = (
    ("function", "Functie, objecten en vaste grenzen", True),
    ("walk", "Loopvlak, spawns en doorgangen", True),
    ("collision", "Collision-footprints en spelersradius", True),
    ("interaction", "Hotspots, approche en bereik", True),
    ("player", "Speler, voetanker en schaal", True),
    ("occlusion", "Zicht, depth en occlusie", True),
    ("composition", "Compositie en leesbaarheid", True),
    ("devices", "Apparaatdetails en toestandkoppeling", True),
    ("closeups", "Close-upcamera's en klikzones (of gemotiveerd N/A)", True),
    ("animations", "Animatie-ankers, timing en triggers (of gemotiveerd N/A)", True),
)
# Timestamps and review metadata are not design content.  In particular, a
# freshly imported adapter document must have the same hash on every load.
WORKFLOW_KEYS = {
    "gate", "validation", "approval", "measurement", "revision", "createdAt",
    "updatedAt", "lastEditor", "generationAdapter", "toolVersion",
}
CRITICAL_LAYERS = {"walk", "collision", "occlusion", "interaction", "device"}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def canonical(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def content_hash(document: dict[str, Any]) -> str:
    """Hash design content, never editable workflow/approval metadata."""
    content = {k: v for k, v in document.items() if k not in WORKFLOW_KEYS}
    return hashlib.sha256(canonical(content).encode("utf-8")).hexdigest()


def file_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def new_id(prefix: str, existing: Iterable[str] = ()) -> str:
    used = set(existing)
    n = 1
    while f"{prefix}-{n}" in used:
        n += 1
    return f"{prefix}-{n}"


def default_layers() -> list[dict[str, Any]]:
    return [{"id": key, "name": name, "color": color, "visible": True, "locked": False} for key, name, color in LAYERS]


def default_checklist() -> list[dict[str, Any]]:
    return [
        {"id": key, "label": label, "required": required, "status": "open", "evidence": "", "notes": "Nog te meten / expliciet te bevestigen.", "measuredBy": "", "measuredAt": None}
        for key, label, required in CHECKLIST
    ]


def empty_scene(scene_id: str = "SCENE", name: str = "Nieuwe scène", width: int = 720, height: int = 540) -> dict[str, Any]:
    return {
        "id": scene_id,
        "name": name,
        "canvas": {"width": width, "height": height, "units": "px", "origin": "top-left", "x": "right", "y": "down"},
        "background": {"file": "", "url": "", "dataUrl": "", "enabled": False, "role": "reference-only", "sha256": ""},
        "player": {"radius": 9, "spawn": [width / 2, height * 0.85], "probe": [width / 2, height * 0.85], "scaleNear": 1, "scaleFar": 1, "depthY": [height * 0.65, height]},
        "layers": default_layers(),
        "elements": [], "devices": [], "cameras": [], "animations": [], "routes": [],
        "checklist": default_checklist(), "notes": "", "source": None,
    }


def new_project(project_id: str = "demo", name: str = "MeasureFirst demo", game: str = "Algemeen", adapter: str = "generic") -> dict[str, Any]:
    now = utc_now()
    return {
        "format": FORMAT, "schemaVersion": SCHEMA_VERSION, "id": project_id,
        "name": name, "game": game, "adapter": adapter, "toolVersion": TOOL_VERSION,
        "revision": 0, "createdAt": now, "updatedAt": now, "lastEditor": "",
        "generationAdapter": None, "scenes": [empty_scene()],
        "measurement": {"status": "open", "contentHash": None, "by": "", "note": "", "at": None},
        "validation": {"status": "not_run", "contentHash": None, "report": None, "at": None},
        "approval": {"status": "pending", "contentHash": None, "measurementHash": None, "by": "", "note": "", "at": None},
    }


def _geom(kind: str, **kwargs: Any) -> dict[str, Any]:
    return {"kind": kind, **kwargs}


def _element(element_id: str, name: str, layer: str, geometry: dict[str, Any], **extra: Any) -> dict[str, Any]:
    value = {
        "id": element_id, "name": name, "layer": layer, "geometry": geometry,
        "verification": "open", "evidence": "", "notes": "", "required": layer in CRITICAL_LAYERS,
        "visible": True, "locked": False, "sourcePath": None, "metadata": {}, "interaction": {},
    }
    value.update(extra)
    return value


def _part(part_id: str, name: str, part_type: str, geometry: dict[str, Any], **extra: Any) -> dict[str, Any]:
    value = {
        "id": part_id, "name": name, "type": part_type, "geometry": geometry,
        "actionId": "", "stateBinding": "", "required": True, "verification": "open",
        "evidence": "", "notes": "", "sourcePath": None,
    }
    value.update(extra)
    return value


def demo_project() -> dict[str, Any]:
    """A small, deliberately unapproved example for offline evaluation."""
    doc = new_project("demo", "Demo · meet eerst", "Voorbeeldgame", "generic")
    scene = doc["scenes"][0]
    scene.update({"id": "DEMO", "name": "Demo werkkamer", "notes": "Alle vinkjes staan bewust open. Dit is geen goedgekeurd plan."})
    scene["elements"] = [
        _element("walk-main", "Loopvlak", "walk", _geom("polygon", points=[[80, 460], [80, 160], [620, 160], [620, 460]]), verification="imported"),
        _element("wall-left", "Vaste wand", "collision", _geom("rect", x=55, y=130, width=25, height=300), verification="imported"),
        _element("device-body", "Computertafel", "device", _geom("rect", x=390, y=205, width=170, height=95), verification="imported"),
        _element("device-collision", "Tafel footprint", "collision", _geom("rect", x=390, y=275, width=170, height=35), verification="imported"),
        _element("device-occlusion", "Tafel afdekking", "occlusion", _geom("polygon", points=[[390, 275], [560, 275], [560, 310], [390, 310]]), verification="imported"),
        _element("device-hotspot", "Computer hotspot", "interaction", _geom("point", x=475, y=330), verification="imported", interaction={"actionId": "terminal", "approach": [475, 355], "reach": 65}),
        _element("route-reference", "Route-referentie", "reference", _geom("segment", points=[[180, 430], [475, 355]]), verification="imported", required=False),
    ]
    scene["devices"] = [{
        "id": "device-computer", "elementId": "device-body", "objectKey": "demo:computer",
        "name": "Computer", "kind": "terminal", "required": True, "mappingStatus": "open",
        "inventoryStatus": "open", "inventoryEvidence": "", "actionId": "terminal", "stateBinding": "local_power",
        "approach": [475, 355], "reach": 65, "evidence": "", "notes": "Voorbeeld; posities zijn geen BEACON9-metingen.",
        "openQuestions": ["Welke bestaande actie/state hoort bij elk onderdeel?"],
        "parts": [
            _part("part-screen", "CRT-scherm", "screen", _geom("rect", x=425, y=215, width=95, height=55), actionId="terminal", stateBinding="local_power"),
            _part("part-power", "Aan/uit-knop", "button", _geom("point", x=545, y=280), actionId="power", stateBinding="local_power"),
            _part("part-led", "Statuslampje", "lamp", _geom("point", x=535, y=230), stateBinding="local_power", required=False),
        ],
    }]
    scene["cameras"] = [{
        "id": "camera-computer", "name": "Computer close-up", "deviceId": "device-computer", "objectKey": "demo:computer",
        "partIds": ["part-screen", "part-power", "part-led"], "position": [475, 390], "target": [475, 250],
        "zoom": 2.0, "viewport": [720, 540], "presentation": "fullscreen-first-person", "clickZones": [],
        "required": True, "status": "open", "evidence": "", "notes": "Alleen camermapping; geen gegenereerd beeld.",
    }]
    scene["animations"] = [{
        "id": "animation-led", "name": "Statuslampje knipperen", "kind": "flicker", "targetType": "part", "targetId": "part-led",
        "anchor": _geom("point", x=535, y=230), "layer": "animation", "trigger": "local_power", "stateBinding": "local_power",
        "timing": {"duration": 1.2, "loop": True}, "required": True, "status": "open", "evidence": "", "notes": "Alleen een anker; geen runtime-animatie.",
    }]
    scene["routes"] = [{
        "id": "route-1", "name": "Spawn → computer", "points": [[360, 430], [180, 430], [180, 355], [475, 355]],
        "required": True, "status": "open", "evidence": "", "notes": "Steekproef, geen volledige bereikbaarheidscertificering.",
        "method": "circle-sweep-sample", "stateBinding": "", "sampleSpacing": 2,
    }]
    return doc


def ensure_document(value: Any) -> dict[str, Any]:
    if not isinstance(value, dict) or value.get("format") != FORMAT:
        raise ValueError("Verwacht een MeasureFirst-project (format=measurefirst.project)")
    if value.get("schemaVersion") != SCHEMA_VERSION:
        raise ValueError("Niet-ondersteunde schemaVersion")
    doc = copy.deepcopy(value)
    if not isinstance(doc.get("id"), str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,80}", doc["id"]):
        raise ValueError("Ongeldige project-id")
    if not isinstance(doc.get("scenes"), list) or not doc["scenes"]:
        raise ValueError("Een project heeft minstens één scène nodig")
    doc.pop("gate", None)
    doc.setdefault("revision", 0)
    doc.setdefault("generationAdapter", None)
    doc.setdefault("measurement", {"status": "open", "contentHash": None, "by": "", "note": "", "at": None})
    doc.setdefault("validation", {"status": "not_run", "contentHash": None, "report": None, "at": None})
    doc.setdefault("approval", {"status": "pending", "contentHash": None, "measurementHash": None, "by": "", "note": "", "at": None})
    scene_ids: set[str] = set()
    for scene in doc["scenes"]:
        if not isinstance(scene, dict) or not isinstance(scene.get("id"), str) or not scene["id"]:
            raise ValueError("Ongeldige scène")
        if scene["id"] in scene_ids:
            raise ValueError("Dubbele scène-id: " + scene["id"])
        scene_ids.add(scene["id"])
        scene.setdefault("name", scene["id"])
        scene.setdefault("canvas", {"width": 720, "height": 540, "units": "px", "origin": "top-left", "x": "right", "y": "down"})
        scene.setdefault("background", {"file": "", "url": "", "dataUrl": "", "enabled": False, "role": "reference-only", "sha256": ""})
        scene.setdefault("player", {"radius": 9, "spawn": [360, 459], "probe": [360, 459], "scaleNear": 1, "scaleFar": 1, "depthY": [351, 540]})
        scene.setdefault("layers", default_layers())
        for key in ("elements", "devices", "cameras", "animations", "routes"):
            scene.setdefault(key, [])
        scene.setdefault("checklist", default_checklist())
        scene.setdefault("notes", "")
        scene.setdefault("source", None)
    return doc


def scene_by_id(doc: dict[str, Any], scene_id: str | None = None) -> dict[str, Any]:
    scenes = doc.get("scenes", [])
    if scene_id is None:
        return scenes[0]
    for scene in scenes:
        if scene.get("id") == scene_id:
            return scene
    raise ValueError("Onbekende scène: " + str(scene_id))


def _finite(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def _point(value: Any) -> bool:
    return isinstance(value, (list, tuple)) and len(value) == 2 and all(_finite(v) for v in value)


def geometry_points(geometry: Any) -> list[list[float]]:
    if not isinstance(geometry, dict):
        return []
    kind = geometry.get("kind")
    if kind in ("polygon", "segment"):
        points = geometry.get("points", [])
        return [list(p) for p in points if _point(p)] if isinstance(points, list) else []
    if kind == "point":
        return [[geometry.get("x"), geometry.get("y")]] if _finite(geometry.get("x")) and _finite(geometry.get("y")) else []
    if kind == "rect":
        x, y, w, h = (geometry.get(k) for k in ("x", "y", "width", "height"))
        if all(_finite(v) for v in (x, y, w, h)):
            return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    return []


def geometry_bbox(geometry: Any) -> list[float] | None:
    points = geometry_points(geometry)
    if not points:
        return None
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    return [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]


def _cross(a: list[float], b: list[float], c: list[float]) -> float:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _on_segment(a: list[float], b: list[float], p: list[float]) -> bool:
    return abs(_cross(a, b, p)) < 1e-7 and min(a[0], b[0]) - 1e-7 <= p[0] <= max(a[0], b[0]) + 1e-7 and min(a[1], b[1]) - 1e-7 <= p[1] <= max(a[1], b[1]) + 1e-7


def _intersects(a: list[float], b: list[float], c: list[float], d: list[float]) -> bool:
    x1, x2, x3, x4 = _cross(a, b, c), _cross(a, b, d), _cross(c, d, a), _cross(c, d, b)
    return (x1 * x2 < 0 and x3 * x4 < 0) or _on_segment(a, b, c) or _on_segment(a, b, d) or _on_segment(c, d, a) or _on_segment(c, d, b)


def point_in_polygon(point: list[float], polygon: list[list[float]]) -> bool:
    if len(polygon) < 3:
        return False
    inside = False
    for a, b in zip(polygon, polygon[1:] + polygon[:1]):
        if _on_segment(a, b, point):
            return True
        if (a[1] > point[1]) != (b[1] > point[1]):
            x = (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]
            if point[0] < x:
                inside = not inside
    return inside


def point_in_geometry(point: list[float], geometry: dict[str, Any]) -> bool:
    if not _point(point) or not isinstance(geometry, dict):
        return False
    kind = geometry.get("kind")
    if kind == "rect":
        x, y, w, h = (geometry.get(k) for k in ("x", "y", "width", "height"))
        return all(_finite(v) for v in (x, y, w, h)) and x <= point[0] <= x + w and y <= point[1] <= y + h
    if kind == "point":
        return _finite(geometry.get("x")) and _finite(geometry.get("y")) and math.hypot(point[0] - geometry["x"], point[1] - geometry["y"]) <= 5
    points = geometry_points(geometry)
    if kind == "polygon":
        return point_in_polygon(point, points)
    if kind == "segment" and len(points) == 2:
        return _on_segment(points[0], points[1], point)
    return False


def _distance_to_segment(p: list[float], a: list[float], b: list[float]) -> float:
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == dy == 0:
        return math.hypot(p[0] - a[0], p[1] - a[1])
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))


def distance_to_geometry(point: list[float], geometry: dict[str, Any]) -> float:
    if not isinstance(geometry, dict) or not _point(point):
        return float("inf")
    if point_in_geometry(point, geometry):
        return 0.0
    points = geometry_points(geometry)
    if not points:
        return float("inf")
    if geometry.get("kind") == "point":
        return math.hypot(point[0] - points[0][0], point[1] - points[0][1])
    pairs = list(zip(points, points[1:] + ([points[0]] if geometry.get("kind") in ("polygon", "rect") else [])))
    return min((_distance_to_segment(point, a, b) for a, b in pairs), default=float("inf"))


def _boundary_distance(point: list[float], geometry: dict[str, Any]) -> float:
    """Distance to the boundary, including when point is inside a shape."""
    points = geometry_points(geometry)
    if not points:
        return float("inf")
    if geometry.get("kind") == "point":
        return math.hypot(point[0] - points[0][0], point[1] - points[0][1])
    pairs = list(zip(points, points[1:] + ([points[0]] if geometry.get("kind") in ("polygon", "rect") else [])))
    return min((_distance_to_segment(point, a, b) for a, b in pairs), default=float("inf"))


def circle_intersects_geometry(center: list[float], radius: float, geometry: dict[str, Any]) -> bool:
    if not _point(center) or not _finite(radius) or radius < 0:
        return True
    return distance_to_geometry(center, geometry) <= radius + 1e-7


def circle_inside_geometry(center: list[float], radius: float, geometry: dict[str, Any]) -> bool:
    if not _point(center) or not _finite(radius) or radius < 0 or not point_in_geometry(center, geometry):
        return False
    return _boundary_distance(center, geometry) >= radius - 1e-7


def _validate_geometry(geometry: Any, path: str, errors: list[str], warnings: list[str], canvas: dict[str, Any], allow_empty: bool = False) -> None:
    if not isinstance(geometry, dict) or geometry.get("kind") not in ("polygon", "rect", "point", "segment"):
        errors.append(path + ": onbekend geometrietype")
        return
    kind = geometry["kind"]
    points = geometry_points(geometry)
    if kind in ("polygon", "segment"):
        raw = geometry.get("points")
        if kind == "polygon" and raw == [] and allow_empty:
            warnings.append(path + ": lege bronpolygoon behouden; geen meetbaar vlak")
            return
        minimum = 3 if kind == "polygon" else 2
        if not isinstance(raw, list) or len(raw) < minimum or len(points) != len(raw):
            errors.append(path + ": ongeldige of te weinig punten")
            return
        if kind == "segment" and (len(raw) != 2 or raw[0] == raw[1]):
            errors.append(path + ": segment heeft twee dezelfde of ongeldige eindpunten")
        if kind == "polygon":
            if len({tuple(p) for p in points}) != len(points):
                errors.append(path + ": herhaalde hoekpunten")
            area = sum(points[i][0] * points[(i + 1) % len(points)][1] - points[(i + 1) % len(points)][0] * points[i][1] for i in range(len(points))) / 2
            if abs(area) < 1e-7:
                errors.append(path + ": polygoon heeft nul oppervlakte")
            for i in range(len(points)):
                for j in range(i + 1, len(points)):
                    if j == i + 1 or (i == 0 and j == len(points) - 1):
                        continue
                    if _intersects(points[i], points[(i + 1) % len(points)], points[j], points[(j + 1) % len(points)]):
                        errors.append(path + ": polygoon kruist zichzelf")
                        break
    elif kind == "point":
        if not _finite(geometry.get("x")) or not _finite(geometry.get("y")):
            errors.append(path + ": ongeldig punt")
            return
    elif kind == "rect":
        if not all(_finite(geometry.get(k)) for k in ("x", "y", "width", "height")) or geometry.get("width", 0) <= 0 or geometry.get("height", 0) <= 0:
            errors.append(path + ": ongeldige rechthoek")
            return
    width, height = canvas.get("width"), canvas.get("height")
    if _finite(width) and _finite(height) and any(not (0 <= p[0] <= width and 0 <= p[1] <= height) for p in points):
        warnings.append(path + ": deels buiten beeld; alleen bewust buiten-beeld-geometrie is toegestaan")


def _checklist_map(scene: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {item.get("id"): item for item in scene.get("checklist", []) if isinstance(item, dict)}


def _evidence(item: dict[str, Any]) -> str:
    return str(item.get("evidence", "")).strip()


def _notes(item: dict[str, Any]) -> str:
    return str(item.get("notes", "")).strip()


def measurement_issues(doc: dict[str, Any]) -> list[str]:
    """Return open human attestations and required mapping records.

    No status is inferred from imported geometry.  N/A always needs a reason;
    done/measured always needs evidence.  This is intentionally fail-closed.
    """
    issues: list[str] = []
    for scene in doc.get("scenes", []):
        sid = scene.get("id", "?")
        items = _checklist_map(scene)
        for key, _label, required in CHECKLIST:
            item = items.get(key)
            if not required:
                continue
            if not item or item.get("status") not in ("done", "not_applicable"):
                issues.append(f"{sid}: meetpunt '{key}' is nog open")
            elif item.get("status") == "not_applicable" and not _notes(item):
                issues.append(f"{sid}: '{key}' is N/A zonder toelichting")
            elif item.get("status") == "done" and not _evidence(item):
                issues.append(f"{sid}: '{key}' is gedaan zonder bewijs")
        for element in scene.get("elements", []):
            if not isinstance(element, dict):
                continue
            eid = element.get("id", "?")
            if element.get("required") and element.get("verification") not in ("measured", "not_applicable"):
                issues.append(f"{sid}/{eid}: geometrie is nog niet gemeten")
            if element.get("verification") == "measured" and not _evidence(element):
                issues.append(f"{sid}/{eid}: meting zonder bewijs")
            if element.get("verification") == "not_applicable" and not _notes(element):
                issues.append(f"{sid}/{eid}: N/A zonder toelichting")
        for device in scene.get("devices", []):
            if not isinstance(device, dict):
                continue
            did = device.get("id", "?")
            if device.get("mappingStatus") not in ("done", "not_applicable"):
                issues.append(f"{sid}: apparaat '{did}' is nog niet gemapt")
            elif device.get("mappingStatus") == "done":
                if not _evidence(device):
                    issues.append(f"{sid}/{did}: apparaatmapping zonder bewijs")
                if device.get("inventoryStatus") not in ("complete", "not_applicable"):
                    issues.append(f"{sid}/{did}: onderdeleninventaris is nog open")
                if device.get("inventoryStatus") == "complete" and not str(device.get("inventoryEvidence", "")).strip():
                    issues.append(f"{sid}/{did}: onderdeleninventaris zonder bewijs")
                if device.get("inventoryStatus") == "not_applicable" and not _notes(device):
                    issues.append(f"{sid}/{did}: N/A-onderdeleninventaris zonder toelichting")
                if device.get("openQuestions"):
                    issues.append(f"{sid}/{did}: open apparaatvragen zijn nog niet opgelost")
                if device.get("actionId") and not str(device.get("stateBinding", "")).strip():
                    issues.append(f"{sid}/{did}: gedeelde toestandsbinding ontbreekt")
            elif not _notes(device):
                issues.append(f"{sid}/{did}: N/A zonder toelichting")
            for part in device.get("parts", []):
                if not isinstance(part, dict):
                    continue
                pid = part.get("id", "?")
                if part.get("verification") not in ("measured", "not_applicable"):
                    issues.append(f"{sid}/{did}/{pid}: apparaatonderdeel is nog niet geverifieerd")
                elif part.get("verification") == "measured" and not _evidence(part):
                    issues.append(f"{sid}/{did}/{pid}: onderdeelmeting zonder bewijs")
                elif part.get("verification") == "not_applicable" and not _notes(part):
                    issues.append(f"{sid}/{did}/{pid}: N/A zonder toelichting")
        for camera in scene.get("cameras", []):
            if not isinstance(camera, dict):
                continue
            cid = camera.get("id", "?")
            if camera.get("status") not in ("done", "not_applicable"):
                issues.append(f"{sid}: close-up '{cid}' is nog open")
            elif camera.get("status") == "done" and not _evidence(camera):
                issues.append(f"{sid}/{cid}: close-upmeting zonder bewijs")
            elif camera.get("status") == "not_applicable" and not _notes(camera):
                issues.append(f"{sid}/{cid}: N/A zonder toelichting")
        for animation in scene.get("animations", []):
            if not isinstance(animation, dict):
                continue
            aid = animation.get("id", "?")
            if animation.get("status") not in ("reserved", "implemented", "not_applicable"):
                issues.append(f"{sid}: animatie '{aid}' is nog open")
            elif animation.get("status") in ("reserved", "implemented") and not _evidence(animation):
                issues.append(f"{sid}/{aid}: animatiemapping zonder bewijs")
            elif animation.get("status") == "not_applicable" and not _notes(animation):
                issues.append(f"{sid}/{aid}: N/A zonder toelichting")
        for route in scene.get("routes", []):
            if not isinstance(route, dict):
                continue
            rid = route.get("id", "?")
            if route.get("status") not in ("done", "not_applicable"):
                issues.append(f"{sid}: route '{rid}' is nog open")
            elif route.get("status") == "done" and not _evidence(route):
                issues.append(f"{sid}/{rid}: routemeting zonder bewijs")
            elif route.get("status") == "not_applicable" and not _notes(route):
                issues.append(f"{sid}/{rid}: N/A zonder toelichting")
    return sorted(set(issues))


def _walk_geometries(scene: dict[str, Any]) -> list[dict[str, Any]]:
    return [
        e.get("geometry", {}) for e in scene.get("elements", [])
        if isinstance(e, dict) and e.get("layer") == "walk"
        and not (isinstance(e.get("metadata"), dict) and e["metadata"].get("referenceOnly"))
        and isinstance(e.get("geometry"), dict)
    ]


def _collision_geometries(scene: dict[str, Any]) -> list[tuple[str, dict[str, Any]]]:
    return [
        (str(e.get("id", "?")), e.get("geometry", {})) for e in scene.get("elements", [])
        if isinstance(e, dict) and e.get("layer") == "collision"
        and not (isinstance(e.get("metadata"), dict) and e["metadata"].get("referenceOnly"))
        and isinstance(e.get("geometry"), dict)
    ]


def _circle_clearance(point: Any, radius: Any, scene: dict[str, Any]) -> list[str]:
    if not _point(point) or not _finite(radius) or radius < 0:
        return ["ongeldig punt of radius"]
    failures: list[str] = []
    walks = _walk_geometries(scene)
    if not walks:
        failures.append("actief loopvlak ontbreekt")
    elif not any(circle_inside_geometry(point, radius, geometry) for geometry in walks):
        failures.append("lichaam met radius past niet binnen loopvlak")
    for cid, geometry in _collision_geometries(scene):
        if circle_intersects_geometry(point, radius, geometry):
            failures.append("lichaam met radius raakt collision " + cid)
    return failures


def _route_check(route: dict[str, Any], scene: dict[str, Any]) -> dict[str, Any]:
    points = route.get("points", [])
    radius = scene.get("player", {}).get("radius", 0)
    result: dict[str, Any] = {"id": route.get("id"), "passed": False, "samples": 0, "failures": [], "method": "circle-sweep-sample", "radius": radius, "limits": "Bemonstering is geen bewijs voor alle mogelijke bewegingen of runtime-deurgedrag."}
    if not isinstance(points, list) or len(points) < 2 or not all(_point(p) for p in points) or not _finite(radius) or radius < 0:
        result["failures"] = ["ongeldige routepunten of spelersradius"]
        return result
    spacing = route.get("sampleSpacing", max(1.0, radius / 2))
    if not _finite(spacing) or spacing <= 0:
        spacing = max(1.0, radius / 2)
    spacing = max(0.5, min(float(spacing), 20.0))
    samples: list[list[float]] = []
    for a, b in zip(points, points[1:]):
        length = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(math.ceil(length / spacing)))
        if len(samples) + n > 5000:
            result["failures"] = ["route overschrijdt het veiligheidslimiet van 5000 samples"]
            return result
        for i in range(n + 1):
            if samples and i == 0:
                continue
            t = i / n
            samples.append([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    failures: list[str] = []
    for point in samples:
        for failure in _circle_clearance(point, radius, scene):
            failures.append(f"[{point[0]:.2f},{point[1]:.2f}] {failure}")
            if len(failures) >= 30:
                break
        if len(failures) >= 30:
            break
    result.update({"passed": not failures, "samples": len(samples), "failures": failures, "sampleSpacing": spacing})
    return result


def validate_document(document: dict[str, Any]) -> dict[str, Any]:
    """Return reproducible static checks; never claim runtime/art certification."""
    try:
        doc = ensure_document(document)
        hash_value = content_hash(doc)
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        return {"passed": False, "technicalPassed": False, "errors": [str(exc)], "technicalErrors": [str(exc)], "measurementIssues": [], "warnings": [], "checks": [], "contentHash": None, "measurementComplete": False, "measurementRegistered": False, "limits": ["Ongeldig projectformaat"]}
    errors: list[str] = []
    warnings: list[str] = []
    checks: list[dict[str, Any]] = []
    route_checks: list[dict[str, Any]] = []
    clearance_checks: list[dict[str, Any]] = []
    try:
        for scene in doc["scenes"]:
            sid = scene.get("id", "?")
            scene_error_start = len(errors)
            canvas = scene.get("canvas", {})
            if not isinstance(canvas, dict) or not _finite(canvas.get("width")) or not _finite(canvas.get("height")) or canvas.get("width", 0) <= 0 or canvas.get("height", 0) <= 0:
                errors.append(f"{sid}: ongeldig canvas")
                canvas = {"width": 0, "height": 0}
            ids: set[str] = set()
            elements = scene.get("elements", [])
            devices = scene.get("devices", [])
            cameras = scene.get("cameras", [])
            animations = scene.get("animations", [])
            routes = scene.get("routes", [])
            if not all(isinstance(x, list) for x in (elements, devices, cameras, animations, routes)):
                errors.append(f"{sid}: objecten, apparaten, camera's, animaties en routes moeten arrays zijn")
                continue
            element_ids: set[str] = set()
            for element in elements:
                if not isinstance(element, dict):
                    errors.append(f"{sid}: element is geen object")
                    continue
                eid = str(element.get("id", ""))
                if not eid or eid in ids:
                    errors.append(f"{sid}: ontbrekende/dubbele object-id '{eid}'")
                ids.add(eid)
                element_ids.add(eid)
                if element.get("layer") not in LAYER_IDS:
                    errors.append(f"{sid}/{eid}: onbekende layer")
                imported = bool(element.get("sourcePath")) and element.get("verification") == "imported"
                _validate_geometry(element.get("geometry"), f"{sid}/{eid}", errors, warnings, canvas, allow_empty=imported)
                interaction = element.get("interaction", {})
                if not isinstance(interaction, dict):
                    errors.append(f"{sid}/{eid}: interaction moet een object zijn")
                    interaction = {}
                approach = interaction.get("approach")
                reach = interaction.get("reach")
                if approach is not None or reach is not None:
                    if not _point(approach) or not _finite(reach) or reach <= 0:
                        errors.append(f"{sid}/{eid}: ongeldige approach/reach")
                    else:
                        failures = _circle_clearance(approach, scene.get("player", {}).get("radius"), scene)
                        clearance_checks.append({"id": eid, "kind": "approach", "passed": not failures, "failures": failures})
                        if failures:
                            errors.extend(f"{sid}/{eid}: onveilige standplek: {x}" for x in failures)
                        if distance_to_geometry(approach, element.get("geometry", {})) > reach + 1e-7:
                            errors.append(f"{sid}/{eid}: approach ligt buiten het opgegeven bereik")
            device_ids: set[str] = set()
            part_owner: dict[str, str] = {}
            for device in devices:
                if not isinstance(device, dict):
                    errors.append(f"{sid}: apparaat is geen object")
                    continue
                did = str(device.get("id", ""))
                if not did or did in ids:
                    errors.append(f"{sid}: ontbrekende/dubbele device-id '{did}'")
                ids.add(did)
                device_ids.add(did)
                if device.get("elementId") and device.get("elementId") not in element_ids:
                    errors.append(f"{sid}/{did}: gekoppelde element bestaat niet")
                if not isinstance(device.get("parts", []), list):
                    errors.append(f"{sid}/{did}: parts moet een array zijn")
                    continue
                for part in device["parts"]:
                    if not isinstance(part, dict):
                        errors.append(f"{sid}/{did}: onderdeel is geen object")
                        continue
                    pid = str(part.get("id", ""))
                    if not pid or pid in part_owner:
                        errors.append(f"{sid}/{did}: ontbrekende/dubbele onderdeel-id '{pid}'")
                    part_owner[pid] = did
                    if part.get("type") not in PART_TYPES:
                        errors.append(f"{sid}/{did}/{pid}: onbekend onderdeeltype")
                    imported = bool(part.get("sourcePath")) and part.get("verification") == "imported"
                    _validate_geometry(part.get("geometry"), f"{sid}/{did}/{pid}", errors, warnings, canvas, allow_empty=imported)
                approach, reach = device.get("approach"), device.get("reach")
                if approach is not None or reach is not None or device.get("actionId"):
                    if not _point(approach) or not _finite(reach) or reach <= 0:
                        errors.append(f"{sid}/{did}: actie vereist een geldige approach en reach")
                    else:
                        failures = _circle_clearance(approach, scene.get("player", {}).get("radius"), scene)
                        clearance_checks.append({"id": did, "kind": "device-approach", "passed": not failures, "failures": failures})
                        if failures:
                            errors.extend(f"{sid}/{did}: onveilige apparaatstandplek: {x}" for x in failures)
                        target = next((e for e in elements if isinstance(e, dict) and e.get("id") == device.get("elementId")), None)
                        if target and distance_to_geometry(approach, target.get("geometry", {})) > reach + 1e-7:
                            errors.append(f"{sid}/{did}: approach ligt buiten het opgegeven bereik")
            for camera in cameras:
                if not isinstance(camera, dict):
                    errors.append(f"{sid}: camera is geen object")
                    continue
                cid = str(camera.get("id", ""))
                if not cid or cid in ids:
                    errors.append(f"{sid}: ontbrekende/dubbele camera-id '{cid}'")
                ids.add(cid)
                device_id = camera.get("deviceId")
                if device_id not in device_ids:
                    errors.append(f"{sid}/{cid}: onbekende device-koppeling")
                else:
                    device = next(d for d in devices if isinstance(d, dict) and d.get("id") == device_id)
                    owned_parts = {p.get("id") for p in device.get("parts", []) if isinstance(p, dict)}
                    if any(pid not in owned_parts for pid in camera.get("partIds", [])):
                        errors.append(f"{sid}/{cid}: onderdeelkoppeling hoort niet bij dit apparaat")
                    if camera.get("objectKey") and device.get("objectKey") and camera.get("objectKey") != device.get("objectKey"):
                        errors.append(f"{sid}/{cid}: kamer en close-up hebben verschillende objectKeys")
                    if camera.get("stateBinding") and device.get("stateBinding") and camera.get("stateBinding") != device.get("stateBinding"):
                        errors.append(f"{sid}/{cid}: kamer en close-up hebben verschillende stateBindings")
                if not _point(camera.get("position")) or not _point(camera.get("target")) or camera.get("position") == camera.get("target"):
                    errors.append(f"{sid}/{cid}: camera positie/target ontbreken of zijn gelijk")
                if not _finite(camera.get("zoom")) or camera.get("zoom", 0) <= 0:
                    errors.append(f"{sid}/{cid}: ongeldige zoom")
                viewport = camera.get("viewport", [])
                if not isinstance(viewport, list) or len(viewport) != 2 or not all(_finite(v) and v > 0 for v in viewport):
                    errors.append(f"{sid}/{cid}: ongeldige viewport")
                if camera.get("presentation") not in (None, "", "fullscreen-first-person", "inspection", "orbit"):
                    errors.append(f"{sid}/{cid}: onbekend presentatietype")
                zones = camera.get("clickZones", [])
                if not isinstance(zones, list):
                    errors.append(f"{sid}/{cid}: clickZones moet een array zijn")
                else:
                    for zone in zones:
                        if isinstance(zone, str):
                            if zone not in element_ids:
                                errors.append(f"{sid}/{cid}: onbekende klikzone '{zone}'")
                        elif not isinstance(zone, dict) or not isinstance(zone.get("geometry"), dict):
                            errors.append(f"{sid}/{cid}: ongeldige klikzone")
                        else:
                            _validate_geometry(zone["geometry"], f"{sid}/{cid}/clickZone", errors, warnings, canvas)
            for animation in animations:
                if not isinstance(animation, dict):
                    errors.append(f"{sid}: animatie is geen object")
                    continue
                aid = str(animation.get("id", ""))
                if not aid or aid in ids:
                    errors.append(f"{sid}: ontbrekende/dubbele animatie-id '{aid}'")
                ids.add(aid)
                if animation.get("kind") not in ANIMATION_TYPES:
                    errors.append(f"{sid}/{aid}: onbekend animatietype")
                target_type, target_id = animation.get("targetType"), animation.get("targetId")
                target_exists = (target_type == "element" and target_id in element_ids) or (target_type == "device" and target_id in device_ids) or (target_type == "part" and target_id in part_owner)
                if not target_exists:
                    errors.append(f"{sid}/{aid}: animatiedoel bestaat niet")
                _validate_geometry(animation.get("anchor"), f"{sid}/{aid}/anchor", errors, warnings, canvas)
                timing = animation.get("timing", {})
                if not isinstance(timing, dict) or not _finite(timing.get("duration")) or timing.get("duration", 0) <= 0:
                    errors.append(f"{sid}/{aid}: duur moet positief zijn")
                if not str(animation.get("trigger", "")).strip():
                    errors.append(f"{sid}/{aid}: trigger/stateBinding ontbreekt")
            for route in routes:
                if not isinstance(route, dict):
                    errors.append(f"{sid}: route is geen object")
                    continue
                rid = str(route.get("id", ""))
                if not rid or rid in ids:
                    errors.append(f"{sid}: ontbrekende/dubbele route-id '{rid}'")
                ids.add(rid)
                report = _route_check(route, scene)
                route_checks.append(report)
                if not report["passed"] and (route.get("required") or route.get("status") == "done"):
                    errors.extend(f"{sid}/{rid}: route niet vrij met spelersradius: {x}" for x in report["failures"])
                elif not report["passed"]:
                    warnings.extend(f"{sid}/{rid}: open route heeft klaringsprobleme: {x}" for x in report["failures"])
            player = scene.get("player", {})
            if not isinstance(player, dict):
                errors.append(f"{sid}: player moet een object zijn")
                continue
            radius = player.get("radius")
            if not _finite(radius) or radius <= 0:
                errors.append(f"{sid}: spelersradius moet positief zijn")
            for key in ("scaleNear", "scaleFar"):
                if not _finite(player.get(key)) or player.get(key, 0) <= 0:
                    errors.append(f"{sid}: speler/{key} moet positief zijn")
            depth = player.get("depthY")
            if not _point(depth) or depth[1] <= depth[0]:
                errors.append(f"{sid}: speler/dieptegebied moet stijgend zijn")
            for key in ("spawn", "probe"):
                point = player.get(key)
                if not _point(point):
                    errors.append(f"{sid}: speler/{key} ontbreekt of is ongeldig")
                    continue
                failures = _circle_clearance(point, radius, scene)
                clearance_checks.append({"id": key, "kind": "player", "passed": not failures, "failures": failures})
                if failures:
                    errors.extend(f"{sid}/speler/{key}: {x}" for x in failures)
            checks.append({"id": sid + ":geometry", "label": "Geometrie, klaring en koppelingen", "passed": len(errors) == scene_error_start})
    except (ValueError, TypeError, KeyError, IndexError, AttributeError) as exc:
        errors.append("Validatie kon niet veilig worden voltooid: " + str(exc))
    issues = measurement_issues(doc)
    technical_errors = sorted(set(errors))
    all_errors = sorted(set(errors + issues))
    measurement = doc.get("measurement", {})
    registered = measurement.get("status") == "registered" and measurement.get("contentHash") == hash_value and not issues
    if not registered:
        all_errors.append("Expliciete meetregistratie voor deze contenthash ontbreekt of is verouderd")
    warnings.append("Statische controles en route-samples bewijzen geen volledige bereikbaarheid, runtime-gedrag, native performance, beeldkwaliteit of artgoedkeuring.")
    return {
        "passed": not all_errors,
        "technicalPassed": not technical_errors,
        "errors": all_errors,
        "technicalErrors": technical_errors,
        "measurementIssues": issues,
        "warnings": sorted(set(warnings)),
        "checks": checks,
        "contentHash": hash_value,
        "measurementComplete": not issues,
        "measurementRegistered": registered,
        "routeChecks": route_checks,
        "clearanceChecks": clearance_checks,
        "method": "JSON/geometry checks + conservative circle sweep samples; human attestations required",
        "limits": ["Geen artgeneratie", "Geen runtime- of gameplaytest", "Geen certificering van perspectief, belichting, alle routes of performance"],
    }


def measurement_current(document: dict[str, Any]) -> bool:
    doc = ensure_document(document)
    measurement = doc.get("measurement", {})
    return measurement.get("status") == "registered" and measurement.get("contentHash") == content_hash(doc) and not measurement_issues(doc)


def validation_current(document: dict[str, Any]) -> bool:
    doc = ensure_document(document)
    validation = doc.get("validation", {})
    report = validation.get("report") or {}
    return (
        measurement_current(doc)
        and validation.get("status") == "passed"
        and validation.get("contentHash") == content_hash(doc)
        and report.get("passed") is True
        and report.get("contentHash") == content_hash(doc)
        and report.get("measurementRegistered") is True
    )


def gate_status(document: dict[str, Any]) -> dict[str, Any]:
    """Derive the gate from content and server-held review metadata."""
    doc = ensure_document(document)
    hash_value = content_hash(doc)
    issues = measurement_issues(doc)
    measured = measurement_current(doc)
    validated = validation_current(doc)
    approval = doc.get("approval", {})
    measurement = doc.get("measurement", {})
    approved = approved_current(doc)
    if issues:
        generation = "blocked"
        reason = "Eerst alle verplichte meetpunten afronden."
    elif not measured:
        generation = "blocked"
        reason = "Registreer de meting expliciet voor deze contenthash."
    elif not validated:
        generation = "blocked"
        reason = "Valideer de geregistreerde meting en huidige contenthash."
    elif not approved:
        generation = "blocked"
        reason = "Expliciete goedkeuring van deze exacte revisie ontbreekt."
    elif not doc.get("generationAdapter"):
        generation = "blocked"
        reason = "Geen generatie-adapter aangesloten; deze tool genereert nooit zelf art."
    else:
        generation = "eligible"
        reason = "Alleen een expliciete, aparte generatieopdracht kan nu worden behandeld."
    return {
        "contentHash": hash_value,
        "measurement": {"status": "complete" if measured else ("open" if issues else "unregistered"), "issues": issues, "contentHash": measurement.get("contentHash"), "by": measurement.get("by", "")},
        "validation": {"status": "passed" if validated else (doc.get("validation", {}).get("status") or "not_current"), "contentHash": doc.get("validation", {}).get("contentHash")},
        "approval": {"status": "approved" if approved else (approval.get("status") or "pending"), "contentHash": approval.get("contentHash"), "by": approval.get("by", ""), "note": approval.get("note", "")},
        "generation": {"status": generation, "reason": reason, "adapterConfigured": bool(doc.get("generationAdapter"))},
        "sequence": ["MEASURE", "VALIDATE", "APPROVE", "GENERATE"],
    }


def approved_current(document: dict[str, Any]) -> bool:
    doc = ensure_document(document)
    approval = doc.get("approval", {})
    measurement = doc.get("measurement", {})
    return (
        validation_current(doc)
        and approval.get("status") == "approved"
        and approval.get("contentHash") == content_hash(doc)
        and approval.get("measurementHash") == measurement.get("contentHash")
    )


def mark_measured(document: dict[str, Any], by: str, note: str = "") -> tuple[dict[str, Any], dict[str, Any]]:
    """Register human measurement only after all mapping checks pass."""
    if not by.strip():
        raise ValueError("Naam van de meter is verplicht")
    doc = ensure_document(document)
    report = validate_document(doc)
    # validate_document also requires registration; registration itself is the
    # action being performed, so assess the pre-registration technical state.
    if report["technicalErrors"] or report["measurementIssues"]:
        raise ValueError("Meting geblokkeerd: " + "; ".join((report["technicalErrors"] + report["measurementIssues"])[:8]))
    doc["measurement"] = {"status": "registered", "contentHash": content_hash(doc), "by": by.strip()[:80], "note": note[:2000], "at": utc_now()}
    doc["validation"] = {"status": "not_run", "contentHash": None, "report": None, "at": None}
    doc["approval"] = {"status": "pending", "contentHash": None, "measurementHash": None, "by": "", "note": "", "at": None}
    return doc, validate_document(doc)


def mark_validated(document: dict[str, Any], report: dict[str, Any]) -> dict[str, Any]:
    doc = ensure_document(document)
    if not measurement_current(doc):
        raise ValueError("Validatie geblokkeerd: registreer eerst de meting voor deze contenthash")
    if report.get("contentHash") != content_hash(doc):
        raise ValueError("Validatierapport hoort bij een andere contenthash")
    doc["validation"] = {"status": "passed" if report.get("passed") else "failed", "contentHash": report.get("contentHash"), "report": report, "at": utc_now()}
    doc["approval"] = {"status": "pending", "contentHash": None, "measurementHash": None, "by": "", "note": "", "at": None}
    return doc


def mark_approval(document: dict[str, Any], decision: str, by: str, note: str = "") -> dict[str, Any]:
    if decision not in ("approved", "rejected"):
        raise ValueError("Ongeldige beslissing")
    if not by.strip():
        raise ValueError("Naam van de goedkeurder is verplicht")
    doc = ensure_document(document)
    if decision == "approved":
        if not measurement_current(doc):
            raise ValueError("Goedkeuring geblokkeerd: meting is open of verouderd")
        if not validation_current(doc):
            raise ValueError("Goedkeuring geblokkeerd: valideer eerst de huidige geregistreerde revisie")
        if not note.strip():
            raise ValueError("Goedkeuring vereist een toelichting met resterende beperkingen")
    doc["approval"] = {
        "status": decision, "contentHash": content_hash(doc) if decision == "approved" else None,
        "measurementHash": doc.get("measurement", {}).get("contentHash") if decision == "approved" else None,
        "by": by.strip()[:80], "note": note[:2000], "at": utc_now(),
    }
    return doc


def generation_request(document: dict[str, Any], confirmation: str = "") -> dict[str, Any]:
    """Fail closed.  No generator is bundled in this tool version."""
    gate = gate_status(document)
    if gate["generation"]["status"] != "eligible":
        return {"allowed": False, "error": "GENERATION_GATE_BLOCKED", "reason": gate["generation"]["reason"], "gate": gate}
    if confirmation != "GENERATE " + gate["contentHash"]:
        return {"allowed": False, "error": "EXPLICIT_CONFIRMATION_REQUIRED", "reason": "Bevestig met GENERATE <contenthash>; er is nog steeds geen generator aangesloten.", "gate": gate}
    return {"allowed": False, "error": "NO_GENERATION_ADAPTER", "reason": "Deze versie bevat bewust geen artgenerator. Koppel alleen na een aparte opdracht en eigen review een adapter.", "gate": gate}


def public_project(document: dict[str, Any]) -> dict[str, Any]:
    doc = ensure_document(document)
    doc["gate"] = gate_status(doc)
    return doc


def write_json_atomic(path: Path, value: Any) -> None:
    import os
    path.parent.mkdir(parents=True, exist_ok=True)
    data = (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode("utf-8")
    fd, temporary = tempfile.mkstemp(prefix=path.name + ".", suffix=".tmp", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))
