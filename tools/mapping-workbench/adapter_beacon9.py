#!/usr/bin/env python3
"""Read-only BEACON9 Godot-2D adapter for MeasureFirst.

The complete scene JSON and available geometry/plan sidecars are preserved under
scene.source. Known geometry receives stable JSON pointers. Missing device
parts, cameras, routes and ambient animation remain explicitly OPEN.
"""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path
from typing import Any
from urllib.parse import quote

import core

SCENES = {"T02": "scene.json", "N03": "n03_scene.json", "S04": "s04_scene.json"}
POLYGONS = {
    "walk_boundary", "visible_polygon", "collider_polygon", "opening_polygon",
    "foreground_polygon", "screen_polygon", "safety_polygon", "exit_polygon",
    "polygon_local", "boundsPolygon", "occlusionPolygon", "visiblePolygon", "solidPolygon",
}
RECTS = {
    "visible_bounds", "portal_rect", "sensor_rect", "barrier_rect", "screen_bounds",
    "planned_box", "bounds", "visualBounds", "box", "frame_rect", "central_walk_lane",
}
POINTS = {"spawn", "approach", "threshold", "interaction_point", "closed_origin", "ground_anchor", "anchor"}
SEGMENTS = {"depth_segment", "center_segment", "arrival_segment"}


def _escape(value: str) -> str:
    return str(value).replace("~", "~0").replace("/", "~1")


def _pointer(path: str, key: Any) -> str:
    return path + "/" + _escape(str(key))


def _is_point(value: Any) -> bool:
    return isinstance(value, list) and len(value) == 2 and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in value)


def _is_points(value: Any) -> bool:
    return isinstance(value, list) and all(_is_point(p) for p in value)


def _category(path: str, key: str) -> str:
    p = path.lower()
    if key == "walk_boundary" or "walk_boundary" in p or key == "central_walk_lane":
        return "walk"
    if "occlusion" in p or key in ("occlusionPolygon", "foreground_polygon", "polygon_local"):
        return "occlusion"
    if "collider" in p or "barrier" in p or key == "solidPolygon":
        return "collision"
    if key in ("approach", "interaction_point", "threshold") or "interaction" in p:
        return "interaction"
    if key in ("visible_polygon", "visible_bounds", "visiblePolygon", "visualBounds", "screen_polygon", "screen_bounds", "portal_rect", "planned_box", "bounds", "box", "frame_rect"):
        return "visible"
    return "reference"


def _geometry(kind: str, value: Any) -> dict[str, Any]:
    if kind == "polygon":
        return {"kind": "polygon", "points": copy.deepcopy(value), **({"allowEmpty": True} if not value else {})}
    if kind == "segment":
        return {"kind": "segment", "points": copy.deepcopy(value)}
    if kind == "point":
        return {"kind": "point", "x": value[0], "y": value[1]}
    if kind == "rect":
        return {"kind": "rect", "x": value[0], "y": value[1], "width": value[2], "height": value[3]}
    raise ValueError(kind)


def _element_id(scene_id: str, path: str, source: str = "scene") -> str:
    digest = hashlib.sha256((source + ":" + scene_id + ":" + path).encode("utf-8")).hexdigest()[:12]
    return "el-" + digest


def extract_elements(scene_id: str, raw: dict[str, Any], source: str = "scene", path_prefix: str = "") -> list[dict[str, Any]]:
    """Extract known geometry without discarding unrecognised source fields.

    Sidecar elements use a separate source namespace and are reference-only;
    they are never silently merged with the runtime scene geometry.
    """
    output: list[dict[str, Any]] = []

    def add(path: str, key: str, kind: str, value: Any, label: str, object_info: dict[str, Any] | None = None) -> None:
        if kind == "rect" and (not isinstance(value, list) or len(value) != 4 or not all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in value)):
            return
        if kind == "point" and not _is_point(value):
            return
        if kind == "segment" and (not isinstance(value, list) or len(value) != 2 or not _is_points(value)):
            return
        if kind == "polygon" and not _is_points(value):
            return
        category = _category(path, key)
        full_path = path_prefix + path
        element = {
            "id": _element_id(scene_id, path, source), "name": label + " · " + key,
            "layer": category, "geometry": _geometry(kind, value),
            "verification": "imported", "evidence": "",
            "notes": "Alleen-lezen bronreferentie; expliciet meten en bewijs toevoegen.",
            "required": category in core.CRITICAL_LAYERS and source == "scene",
            "visible": source == "scene", "locked": source != "scene",
            "sourcePath": full_path, "sourceKind": kind,
            "metadata": {"sourceKey": key, "imported": True, "sourceNamespace": source, "referenceOnly": source != "scene"},
            "interaction": {},
        }
        if object_info:
            element["metadata"].update({k: copy.deepcopy(v) for k, v in object_info.items() if k in ("objectId", "objectIndex", "objectType", "action", "interaction")})
            if object_info.get("action"):
                element["interaction"]["actionId"] = object_info["action"]
            if object_info.get("interaction"):
                element["interaction"]["actionId"] = object_info["interaction"]
        output.append(element)

    def visit(value: Any, path: str = "", label: str = "scene", object_info: dict[str, Any] | None = None) -> None:
        if isinstance(value, dict):
            local_label = str(value.get("id", label))
            local_info = object_info
            if "id" in value and (path.startswith("/objects/") or path.startswith("/scene_fields/")):
                local_info = {
                    "objectId": value.get("id"), "objectIndex": path.split("/")[2] if len(path.split("/")) > 2 else "",
                    "objectType": value.get("type") or value.get("kind"),
                    "action": value.get("action"), "interaction": value.get("interaction"),
                }
            for key, child in value.items():
                child_path = _pointer(path, key)
                if key in POLYGONS and _is_points(child):
                    add(child_path, key, "polygon", child, local_label, local_info)
                elif key == "polygons" and isinstance(child, list):
                    for index, polygon in enumerate(child):
                        if _is_points(polygon):
                            add(_pointer(child_path, index), key + "/" + str(index), "polygon", polygon, local_label, local_info)
                elif key in RECTS and isinstance(child, list) and len(child) == 4:
                    add(child_path, key, "rect", child, local_label, local_info)
                elif key in POINTS and _is_point(child):
                    add(child_path, key, "point", child, local_label, local_info)
                elif key in SEGMENTS and _is_points(child) and len(child) == 2:
                    add(child_path, key, "segment", child, local_label, local_info)
                elif key == "frame_contours" and isinstance(child, dict):
                    for frame_key, polygon in child.items():
                        if _is_points(polygon):
                            add(_pointer(child_path, frame_key), "frame_contours/" + str(frame_key), "polygon", polygon, local_label, local_info)
                elif isinstance(child, (dict, list)):
                    visit(child, child_path, local_label, local_info)
        elif isinstance(value, list):
            for index, child in enumerate(value):
                visit(child, _pointer(path, index), label, object_info)

    visit(raw)
    for element in output:
        if element["sourcePath"].endswith("/spawn"):
            element["name"] = "Spawn / voetanker"
        if element["sourcePath"].endswith("/walk_boundary"):
            element["name"] = "Loopvlak / walk_boundary"
    return output


def _find_element(elements: list[dict[str, Any]], object_index: int, preferred=("visible", "device", "collision")) -> str | None:
    prefix = f"/objects/{object_index}/"
    candidates = [e for e in elements if str(e.get("sourcePath", "")).startswith(prefix) or str(e.get("sourcePath", "")) == f"/objects/{object_index}"]
    for layer in preferred:
        for element in candidates:
            if element.get("layer") == layer:
                return element["id"]
    return candidates[0]["id"] if candidates else None


def _part(part_id: str, name: str, part_type: str, geometry: dict[str, Any], source_path: str, **extra: Any) -> dict[str, Any]:
    value = {
        "id": part_id, "name": name, "type": part_type, "geometry": geometry,
        "actionId": "", "stateBinding": "", "required": True,
        "verification": "imported", "evidence": "", "sourcePath": source_path,
        "notes": "Expliciete brongeometrie; nog niet visueel geverifieerd.",
    }
    value.update(extra)
    return value


def derive_devices(scene_id: str, raw: dict[str, Any], elements: list[dict[str, Any]]) -> list[dict[str, Any]]:
    devices: list[dict[str, Any]] = []
    for index, obj in enumerate(raw.get("objects", [])):
        if not isinstance(obj, dict):
            continue
        obj_id = str(obj.get("id", f"object-{index}"))
        obj_type = str(obj.get("type") or obj.get("kind") or "")
        is_device = obj_type in ("terminal", "cooler", "patch", "rack", "rack_install", "rack_repair") or any(token in obj_id.lower() for token in ("terminal", "cooler", "patchbay", "rack"))
        if not is_device:
            continue
        prefix = f"/objects/{index}"
        device_id = "device-" + hashlib.sha256((scene_id + ":" + obj_id).encode()).hexdigest()[:10]
        device = {
            "id": device_id, "elementId": _find_element(elements, index),
            "objectKey": f"beacon9:{scene_id}:{obj_id}", "name": obj_id, "kind": obj_type or "other",
            "required": True, "mappingStatus": "open", "inventoryStatus": "open", "inventoryEvidence": "",
            "actionId": obj.get("action") or obj.get("interaction") or "", "stateBinding": "",
            "approach": copy.deepcopy(obj.get("approach")) if _is_point(obj.get("approach")) else None,
            "reach": obj.get("reach"), "evidence": "",
            "notes": "OPEN: knoppen, meters, LCD’s, lampjes, toestanden en close-up zijn niet uit deze scene afgeleid.",
            "openQuestions": [
                "Welke schermen, knoppen, meters, LCD’s en lampjes zijn aanwezig en nodig?",
                "Welke bestaande actie/state hoort bij elk onderdeel?",
                "Welke close-upcamera, klikzones en gedeelde objectstatus zijn vereist?",
            ],
            "parts": [], "sourceObjectIndex": index, "sourceObjectId": obj_id,
        }
        # Only explicit source geometry becomes a part. No guessed buttons.
        if _is_points(obj.get("screen_polygon")) and obj["screen_polygon"]:
            device["parts"].append(_part(device_id + "-screen", "Scherm (bronpolygoon)", "screen", _geometry("polygon", obj["screen_polygon"]), prefix + "/screen_polygon", actionId=obj.get("interaction") or obj.get("action") or ""))
        elif isinstance(obj.get("screen_bounds"), list) and len(obj["screen_bounds"]) == 4:
            device["parts"].append(_part(device_id + "-screen", "Scherm (bronbounds)", "screen", _geometry("rect", obj["screen_bounds"]), prefix + "/screen_bounds", actionId=obj.get("interaction") or obj.get("action") or ""))
        sockets = obj.get("socket_positions")
        if isinstance(sockets, dict):
            for group, contacts in sockets.items():
                if not isinstance(contacts, dict):
                    continue
                for contact, point in contacts.items():
                    if _is_point(point):
                        device["parts"].append(_part(device_id + "-port-" + str(len(device["parts"]) + 1), f"Poort {group} / {contact}", "port", _geometry("point", point), prefix + "/socket_positions/" + _escape(group) + "/" + _escape(contact), actionId=obj.get("interaction") or "patch", required=False, metadata={"group": group, "contact": contact}))
        devices.append(device)
    return devices


def derive_animations(scene_id: str, raw: dict[str, Any], elements: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Retain explicit door-leaf data; do not invent ambient motion."""
    animations: list[dict[str, Any]] = []
    for index, obj in enumerate(raw.get("objects", [])):
        if not isinstance(obj, dict):
            continue
        leaves = obj.get("moving_leaf_occlusion")
        if not isinstance(leaves, list):
            continue
        for leaf_index, leaf in enumerate(leaves):
            if not isinstance(leaf, dict) or not _is_point(leaf.get("closed_origin")):
                continue
            origin = leaf["closed_origin"]
            source_path = f"/objects/{index}/moving_leaf_occlusion/{leaf_index}"
            target = next((e["id"] for e in elements if str(e.get("sourcePath", "")).startswith(source_path)), None)
            if target is None:
                target = _find_element(elements, index)
            duration = obj.get("duration", 1)
            animations.append({
                "id": f"animation-{scene_id.lower()}-{index}-{leaf_index}",
                "name": f"{obj.get('id', 'deur')} / blad {leaf_index + 1}",
                "kind": "door", "targetType": "element", "targetId": target,
                "anchor": _geometry("point", origin), "layer": "animation",
                "trigger": "door_state", "stateBinding": obj.get("station_door_id", ""),
                "timing": {"duration": duration if isinstance(duration, (int, float)) and duration > 0 else 1, "loop": False},
                "required": True, "status": "open", "evidence": "",
                "notes": "Bestaande deurdata behouden als OPEN mapping; geen nieuwe animatie of runtime-koppeling.",
                "sourcePath": source_path, "sourceStatus": "imported",
            })
    return animations


class Beacon9Adapter:
    def __init__(self, root: str | Path):
        self.root = Path(root).resolve()
        self.assets = self.root / "project" / "assets" / "painted"
        self.geometry = self.root / "geometry"

    def available(self) -> bool:
        return self.assets.is_dir()

    def projects(self) -> list[dict[str, Any]]:
        result = []
        for key, filename in SCENES.items():
            path = self.assets / filename
            if path.is_file():
                result.append({"id": "beacon9-" + key, "key": key, "name": "BEACON9 · " + key, "game": "BEACON9", "adapter": "beacon9-godot-2d", "sourceFile": filename})
        return result

    def source_path(self, key: str) -> Path:
        if key not in SCENES:
            raise ValueError("Onbekende BEACON9-scène")
        return self.assets / SCENES[key]

    def sidecar_paths(self, key: str) -> list[Path]:
        if key not in SCENES:
            raise ValueError("Onbekende BEACON9-scène")
        if not self.geometry.is_dir():
            return []
        return sorted(p for p in self.geometry.glob("*.json") if p.stem == key or p.stem.startswith(key + "_"))

    def source_hash(self, key: str) -> str:
        """Hash the scene, its sidecars, and referenced background/atlas assets."""
        return self.source_fingerprint(key)

    def source_fingerprint(self, key: str) -> str:
        scene_path = self.source_path(key)
        raw = json.loads(scene_path.read_text(encoding="utf-8"))
        paths = [scene_path] + self.sidecar_paths(key)
        background = raw.get("background", {}) if isinstance(raw.get("background"), dict) else {}
        player = raw.get("player", {}) if isinstance(raw.get("player"), dict) else {}
        for filename in (background.get("file"), player.get("atlas")):
            if isinstance(filename, str) and filename:
                try:
                    paths.append(self.asset_path(key, filename))
                except ValueError:
                    # Missing/unsupported source assets stay visible as open
                    # provenance issues; they are never fetched or guessed.
                    pass
        unique_paths = list(dict.fromkeys(path.resolve() for path in paths))
        digest = hashlib.sha256()
        for path in unique_paths:
            digest.update(str(path.relative_to(self.root)).encode("utf-8"))
            digest.update(b"\0")
            digest.update(path.read_bytes())
            digest.update(b"\0")
        return digest.hexdigest()

    def asset_path(self, key: str, filename: str) -> Path:
        if key not in SCENES or not filename or Path(filename).name != filename:
            raise ValueError("Ongeldige asset")
        if Path(filename).suffix.lower() not in (".png", ".json", ".webp", ".jpg", ".jpeg"):
            raise ValueError("Assettype niet toegestaan")
        path = (self.assets / filename).resolve()
        if self.assets.resolve() not in path.parents or not path.is_file():
            raise ValueError("Asset niet gevonden")
        return path

    def _sidecars(self, key: str) -> list[dict[str, Any]]:
        result = []
        for path in self.sidecar_paths(key):
            raw = json.loads(path.read_text(encoding="utf-8"))
            result.append({"file": path.name, "sha256": core.file_hash(path), "readOnly": True, "raw": raw})
        return result

    def load(self, key: str) -> dict[str, Any]:
        path = self.source_path(key)
        raw_bytes = path.read_bytes()
        raw = json.loads(raw_bytes)
        project_id = "beacon9-" + key
        doc = core.new_project(project_id, "BEACON9 · " + key, "BEACON9", "beacon9-godot-2d")
        scene = doc["scenes"][0]
        width, height = raw.get("resolution", [720, 540])
        scene.update({"id": key, "name": raw.get("name") or raw.get("scene_id") or key, "notes": "Geïmporteerd uit alleen-lezen BEACON9-bron. Bestaande geometrie is niet automatisch gemeten of goedgekeurd."})
        scene["canvas"] = {"width": width, "height": height, "units": "px", "origin": "top-left", "x": "right", "y": "down", "source": raw.get("coordinate_system", "")}
        background_file = str(raw.get("background", {}).get("file", ""))
        background_path = self.assets / background_file if background_file else None
        background_hash = core.file_hash(background_path) if background_path and background_path.is_file() else ""
        scene["background"] = {
            "file": background_file,
            "url": f"/api/asset?project={project_id}&file=" + quote(background_file),
            "dataUrl": "", "enabled": bool(background_file), "role": "reference-only",
            "sha256": raw.get("background", {}).get("sha256", ""), "verifiedSha256": background_hash,
            "hashMatches": bool(background_hash and background_hash == raw.get("background", {}).get("sha256", "")),
        }
        player = raw.get("player", {})
        atlas = str(player.get("atlas", ""))
        scene["player"] = {
            "radius": player.get("radius", 9), "spawn": copy.deepcopy(raw.get("spawn", [width / 2, height * 0.85])),
            "probe": copy.deepcopy(raw.get("spawn", [width / 2, height * 0.85])),
            "scaleNear": player.get("scale_near", 1), "scaleFar": player.get("scale_far", 1),
            "depthY": copy.deepcopy(player.get("depth_y", [height * 0.65, height])),
            "atlas": atlas, "atlasUrl": f"/api/asset?project={project_id}&file=" + quote(atlas) if atlas else "",
            "source": copy.deepcopy(player),
        }
        sidecars = self._sidecars(key)
        scene["source"] = {
            "adapter": "beacon9-godot-2d", "key": key, "file": path.name,
            "sha256": hashlib.sha256(raw_bytes).hexdigest(), "combinedSha256": self.source_fingerprint(key),
            "readOnly": True, "raw": raw, "sidecars": sidecars,
        }
        scene["elements"] = extract_elements(key, raw)
        # Sidecar geometry is reference-only and disabled on canvas until a
        # reviewer explicitly promotes a mapping; it is never silently merged.
        for sidecar in sidecars:
            scene["elements"].extend(extract_elements(key, sidecar["raw"], source="sidecar:" + sidecar["file"], path_prefix="sidecar:" + sidecar["file"] + "#"))
        scene["devices"] = derive_devices(key, raw, scene["elements"])
        scene["animations"] = derive_animations(key, raw, scene["elements"])
        scene["cameras"] = []
        scene["routes"] = []
        scene["checklist"] = core.default_checklist()
        for item in scene["checklist"]:
            item["notes"] = "Geïmporteerde bron is geen meting of goedkeuring; expliciet controleren en bewijsnotitie invullen."
        doc["generationAdapter"] = None
        return doc
