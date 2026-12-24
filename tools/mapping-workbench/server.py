#!/usr/bin/env python3
"""MeasureFirst local/shared mapping-workbench server.

Standard-library only. Source adapters are read-only; writes go to an isolated
 draft directory. There is intentionally no game launch, runtime apply, AI call,
or art generation endpoint. See README.md for the agent/HTTP contract.
"""
from __future__ import annotations

import argparse
import copy
import json
import mimetypes
import os
import queue
import re
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

import core
from adapter_beacon9 import Beacon9Adapter

TOOL_NAME = "MeasureFirst Mapping Workbench"
MAX_BODY = 12 * 1024 * 1024
SAFE_ID = re.compile(r"^[A-Za-z0-9_.-]{1,80}$")


class Conflict(Exception):
    """The submitted revision or source is no longer current."""


class ReviewBlocked(Exception):
    def __init__(self, message: str, report: dict | None = None, code: str = "REVIEW_BLOCKED"):
        super().__init__(message)
        self.report = report
        self.code = code


class Hub:
    """In-process SSE presence/document notifications; JSON drafts are durable."""
    def __init__(self):
        self.lock = threading.RLock()
        self.clients: dict[str, dict[str, dict]] = {}

    def join(self, project: str, name: str, color: str) -> tuple[str, queue.Queue]:
        client_id = secrets.token_urlsafe(9)
        q: queue.Queue = queue.Queue(maxsize=100)
        with self.lock:
            self.clients.setdefault(project, {})[client_id] = {"queue": q, "name": name or "Kijker", "color": color or "#8ea7ff", "selection": None}
            self._presence_locked(project)
        return client_id, q

    def leave(self, project: str, client_id: str) -> None:
        with self.lock:
            self.clients.get(project, {}).pop(client_id, None)
            self._presence_locked(project)

    def presence(self, project: str) -> list[dict]:
        with self.lock:
            return [{"id": cid, "name": c["name"], "color": c["color"], "selection": c["selection"]} for cid, c in self.clients.get(project, {}).items()]

    def _presence_locked(self, project: str) -> None:
        event = {"type": "presence", "clients": self.presence(project)}
        for client in list(self.clients.get(project, {}).values()):
            self._put(client["queue"], event)

    def select(self, project: str, client_id: str, selection: Any) -> None:
        with self.lock:
            client = self.clients.get(project, {}).get(client_id)
            if client:
                client["selection"] = selection
                self._presence_locked(project)

    def publish(self, project: str, event: dict) -> None:
        with self.lock:
            for client in list(self.clients.get(project, {}).values()):
                self._put(client["queue"], event)

    @staticmethod
    def _put(q: queue.Queue, event: dict) -> None:
        try:
            q.put_nowait(event)
        except queue.Full:
            try:
                q.get_nowait()
                q.put_nowait(event)
            except (queue.Empty, queue.Full):
                pass


def _open_measurement() -> dict:
    return {"status": "open", "contentHash": None, "by": "", "note": "", "at": None}


def _open_validation() -> dict:
    return {"status": "not_run", "contentHash": None, "report": None, "at": None}


def _open_approval() -> dict:
    return {"status": "pending", "contentHash": None, "measurementHash": None, "by": "", "note": "", "at": None}


def _reset_review(doc: dict) -> None:
    doc["measurement"] = _open_measurement()
    doc["validation"] = _open_validation()
    doc["approval"] = _open_approval()


class Store:
    def __init__(self, data_dir: Path, beacon: Beacon9Adapter | None):
        self.data = data_dir.resolve()
        self.drafts = self.data / "drafts"
        self.history = self.data / "history"
        self.beacon = beacon
        self.lock = threading.RLock()
        self.drafts.mkdir(parents=True, exist_ok=True)
        self.history.mkdir(parents=True, exist_ok=True)

    def _path(self, project_id: str) -> Path:
        if not isinstance(project_id, str) or not SAFE_ID.fullmatch(project_id):
            raise ValueError("Ongeldige project-id")
        return self.drafts / (project_id + ".json")

    def _read_draft(self, project_id: str) -> dict | None:
        path = self._path(project_id)
        if not path.is_file():
            return None
        value = core.read_json(path)
        if not isinstance(value, dict) or not isinstance(value.get("document"), dict):
            raise ValueError("Beschadigd conceptbestand")
        return value

    def _fresh(self, project_id: str) -> tuple[dict | None, str | None]:
        if project_id == "demo":
            return core.demo_project(), None
        if self.beacon:
            known = {item["id"]: item["key"] for item in self.beacon.projects()}
            if project_id in known:
                key = known[project_id]
                return self.beacon.load(key), self.beacon.source_hash(key)
        # Generic imported projects have no external fresh source. Their draft
        # is the authoritative document and must remain loadable without adapter.
        if self._path(project_id).is_file():
            return None, None
        raise ValueError("Onbekend project; importeer eerst een MeasureFirst-project")

    def projects(self) -> list[dict]:
        result = [{"id": "demo", "name": "Demo · meet eerst", "game": "Voorbeeldgame", "adapter": "generic", "hasDraft": self._path("demo").exists()}]
        listed = {"demo"}
        if self.beacon and self.beacon.available():
            for item in self.beacon.projects():
                item["hasDraft"] = self._path(item["id"]).exists()
                result.append(item)
                listed.add(item["id"])
        for path in sorted(self.drafts.glob("*.json")):
            pid = path.stem
            if pid in listed:
                continue
            try:
                env = self._read_draft(pid)
                doc = env["document"]
                result.append({"id": pid, "name": doc.get("name", pid), "game": doc.get("game", ""), "adapter": doc.get("adapter", "generic"), "hasDraft": True})
            except Exception:
                result.append({"id": pid, "name": pid, "game": "", "adapter": "unknown", "hasDraft": True, "error": "Concept kon niet worden gelezen"})
        return result

    def history_items(self, project_id: str) -> list[dict]:
        """Return metadata only; historical source documents are not exposed here."""
        self._path(project_id)  # validate before constructing a glob
        result: list[dict] = []
        for path in sorted(self.history.glob(project_id + "-*.json"), reverse=True)[:100]:
            try:
                envelope = core.read_json(path)
                document = core.ensure_document(envelope["document"])
                result.append({
                    "revision": int(envelope.get("revision", document.get("revision", 0))),
                    "updatedAt": envelope.get("updatedAt", document.get("updatedAt")),
                    "lastEditor": str(envelope.get("lastEditor", ""))[:80],
                    "contentHash": core.content_hash(document),
                })
            except (OSError, ValueError, KeyError, TypeError, json.JSONDecodeError):
                continue
        return result

    def load(self, project_id: str) -> dict:
        with self.lock:
            env = self._read_draft(project_id)
            fresh, fresh_hash = self._fresh(project_id)
            if env is None:
                if fresh is None:
                    raise ValueError("Onbekend project")
                doc = core.ensure_document(fresh)
                revision = int(doc.get("revision", 0))
                base_hash = fresh_hash
                has_draft = False
                last_editor = ""
                updated = doc.get("updatedAt")
            else:
                doc = core.ensure_document(env["document"])
                revision = int(env.get("revision", doc.get("revision", 0)))
                base_hash = env.get("sourceHash", fresh_hash)
                has_draft = True
                last_editor = env.get("lastEditor", "")
                updated = env.get("updatedAt", doc.get("updatedAt"))
            source_changed = bool(fresh_hash and (not base_hash or fresh_hash != base_hash))
            doc["revision"] = revision
            read_only_source = bool(fresh_hash) or any(s.get("source", {}).get("readOnly") for s in doc.get("scenes", []) if isinstance(s.get("source"), dict))
            return {
                "document": core.public_project(doc), "revision": revision,
                "sourceHash": fresh_hash, "baseSourceHash": base_hash,
                "sourceChanged": source_changed, "hasDraft": has_draft,
                "lastEditor": last_editor, "updatedAt": updated,
                "readOnlySource": read_only_source,
            }

    def _current_for_write(self, project_id: str, base_revision: int) -> tuple[dict, dict | None, str | None]:
        current = self.load(project_id)
        if current["sourceChanged"]:
            raise Conflict("De alleen-lezen bron is gewijzigd. Exporteer je concept en voeg wijzigingen bewust samen; opslaan is geblokkeerd.")
        if int(base_revision) != int(current["revision"]):
            raise Conflict(f"Revisieconflict: verwacht {current['revision']}, ontvangen {base_revision}. Ververs en voeg bewust samen.")
        fresh, fresh_hash = self._fresh(project_id)
        return current, fresh, fresh_hash

    @staticmethod
    def _protected_copy(current: dict, submitted: Any, fresh: dict | None) -> dict:
        """Take design proposals only; workflow fields remain server-controlled."""
        if not isinstance(submitted, dict):
            raise ValueError("document ontbreekt of is geen object")
        doc = core.ensure_document(submitted)
        old = core.ensure_document(current["document"])
        for key in ("format", "schemaVersion", "id", "generationAdapter", "toolVersion"):
            if key in old and doc.get(key) != old.get(key):
                raise ValueError("Beschermd projectveld gewijzigd: " + key)
        if len(doc.get("scenes", [])) != len(old.get("scenes", [])):
            raise ValueError("Scènes toevoegen/verwijderen is een aparte adapteractie")
        for index, (new_scene, old_scene) in enumerate(zip(doc["scenes"], old["scenes"])):
            if new_scene.get("id") != old_scene.get("id"):
                raise ValueError("Scène-id is beschermd")
            old_source = old_scene.get("source")
            if old_source is not None and new_scene.get("source") != old_source:
                raise ValueError("Alleen-lezen bronmetadata/raw scene is beschermd")
            if old_source is None and new_scene.get("source") is not None:
                raise ValueError("Bronmetadata kan alleen via een adapter of import worden toegevoegd")
            if fresh and index < len(fresh.get("scenes", [])):
                fresh_source = fresh["scenes"][index].get("source")
                if fresh_source is not None and new_scene.get("source") != fresh_source:
                    raise ValueError("Bronscene gewijzigd; alleen de adapter mag dit doen")
        # Never trust client-supplied review metadata, even when its hash matches.
        doc["measurement"] = copy.deepcopy(old.get("measurement", _open_measurement()))
        doc["validation"] = copy.deepcopy(old.get("validation", _open_validation()))
        doc["approval"] = copy.deepcopy(old.get("approval", _open_approval()))
        doc["generationAdapter"] = copy.deepcopy(old.get("generationAdapter"))
        doc["revision"] = old.get("revision", 0)
        doc["createdAt"] = old.get("createdAt")
        doc["updatedAt"] = old.get("updatedAt")
        doc["lastEditor"] = old.get("lastEditor", "")
        return doc

    def _write(self, project_id: str, doc: dict, previous: dict | None, editor: str, source_hash: str | None) -> dict:
        revision = int(previous.get("revision", doc.get("revision", 0)) if previous else doc.get("revision", 0)) + 1
        doc["revision"] = revision
        doc["updatedAt"] = core.utc_now()
        doc["lastEditor"] = str(editor)[:80]
        env = {"document": doc, "revision": revision, "sourceHash": source_hash, "lastEditor": str(editor)[:80], "updatedAt": doc["updatedAt"]}
        path = self._path(project_id)
        if path.exists():
            core.write_json_atomic(self.history / (project_id + "-" + str(time.time_ns()) + ".json"), self._read_draft(project_id))
        core.write_json_atomic(path, env)
        return self.load(project_id)

    def save(self, project_id: str, base_revision: int, submitted: dict, editor: str) -> dict:
        with self.lock:
            current, fresh, source_hash = self._current_for_write(project_id, base_revision)
            doc = self._protected_copy(current, submitted, fresh)
            if core.content_hash(current["document"]) != core.content_hash(doc):
                _reset_review(doc)
            return self._write(project_id, doc, current, editor, source_hash)

    def measure(self, project_id: str, base_revision: int, by: str, note: str, editor: str) -> tuple[dict, dict]:
        """Measure the saved revision, never an un saved client document."""
        with self.lock:
            current, _fresh, source_hash = self._current_for_write(project_id, base_revision)
            doc = core.ensure_document(current["document"])
            try:
                doc, report = core.mark_measured(doc, by, note)
            except ValueError as exc:
                raise ReviewBlocked(str(exc), core.validate_document(doc), "MEASUREMENT_BLOCKED") from exc
            if not report.get("passed"):
                raise ReviewBlocked("Meting is geregistreerd, maar validatie is niet geslaagd", report, "MEASUREMENT_BLOCKED")
            return self._write(project_id, doc, current, editor or by, source_hash), report

    def validate(self, project_id: str, base_revision: int, editor: str) -> tuple[dict, dict]:
        """Validate the saved, explicitly measured revision."""
        with self.lock:
            current, _fresh, source_hash = self._current_for_write(project_id, base_revision)
            doc = core.ensure_document(current["document"])
            report = core.validate_document(doc)
            if not core.measurement_current(doc):
                raise ReviewBlocked("Valideer pas na expliciete meetregistratie van deze hash", report, "MEASUREMENT_REQUIRED")
            doc = core.mark_validated(doc, report)
            return self._write(project_id, doc, current, editor, source_hash), report

    def approve(self, project_id: str, base_revision: int, decision: str, by: str, note: str) -> dict:
        with self.lock:
            current, _fresh, source_hash = self._current_for_write(project_id, base_revision)
            doc = core.ensure_document(current["document"])
            try:
                doc = core.mark_approval(doc, decision, by, note)
            except ValueError as exc:
                raise ReviewBlocked(str(exc), core.validate_document(doc), "APPROVAL_BLOCKED") from exc
            return self._write(project_id, doc, current, by, source_hash)

    def import_project(self, submitted: dict, editor: str) -> dict:
        with self.lock:
            doc = core.ensure_document(submitted)
            # Imported review claims are untrusted and always reset, including
            # per-object attestations. Preserve geometry/provenance, not claims.
            _reset_review(doc)
            doc["generationAdapter"] = None
            for scene in doc["scenes"]:
                for item in scene.get("checklist", []):
                    if isinstance(item, dict):
                        item.update({"status": "open", "evidence": "", "measuredBy": "", "measuredAt": None})
                        item["notes"] = "Importclaim gereset; opnieuw controleren en bewijs toevoegen."
                for element in scene.get("elements", []):
                    if isinstance(element, dict):
                        element["verification"] = "imported" if element.get("sourcePath") else "open"
                        element["evidence"] = ""
                        element["notes"] = "Geïmporteerde geometrie is geen meting; bewijs toevoegen."
                for device in scene.get("devices", []):
                    if not isinstance(device, dict):
                        continue
                    device.update({"mappingStatus": "open", "inventoryStatus": "open", "inventoryEvidence": "", "evidence": ""})
                    device["notes"] = "Geïmporteerd apparaat is OPEN; inventaris en koppelingen opnieuw controleren."
                    for part in device.get("parts", []):
                        if isinstance(part, dict):
                            part["verification"] = "imported" if part.get("sourcePath") else "open"
                            part["evidence"] = ""
                for camera in scene.get("cameras", []):
                    if isinstance(camera, dict):
                        camera.update({"status": "open", "evidence": ""})
                        camera["notes"] = "OPEN camera-anker; niet gemeten of geïmplementeerd."
                for animation in scene.get("animations", []):
                    if isinstance(animation, dict):
                        animation.update({"status": "open", "evidence": ""})
                        animation["notes"] = "OPEN animatie-anker; niet gemeten of geïmplementeerd."
                for route in scene.get("routes", []):
                    if isinstance(route, dict):
                        route.update({"status": "open", "evidence": ""})
                        route["notes"] = "OPEN routevoorstel; opnieuw controleren."
                if isinstance(scene.get("source"), dict):
                    scene["source"]["readOnly"] = True
            base = doc["id"]
            candidate = base
            n = 2
            reserved = {"demo"} | ({item["id"] for item in self.beacon.projects()} if self.beacon else set())
            while self._path(candidate).exists() or candidate in reserved:
                suffix = "-" + str(n)
                candidate = base[:80 - len(suffix)] + suffix
                n += 1
            doc["id"] = candidate
            doc["revision"] = 0
            return self._write(candidate, doc, None, editor, None)


class Handler(BaseHTTPRequestHandler):
    server_version = "MeasureFirst/" + core.TOOL_VERSION
    store: Store
    hub: Hub
    web: Path
    token: str | None
    read_only = False

    def log_message(self, fmt: str, *args) -> None:
        print("%s - %s" % (self.address_string(), fmt % args), flush=True)

    def _headers(self, status: int, content_type: str, length: int | None = None, extra: dict | None = None) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        if length is not None:
            self.send_header("Content-Length", str(length))
        for key, value in (extra or {}).items():
            self.send_header(key, value)
        self.end_headers()

    def _json(self, value, status: int = 200, extra: dict | None = None) -> None:
        data = json.dumps(value, ensure_ascii=False, allow_nan=False).encode("utf-8")
        try:
            self._headers(status, "application/json; charset=utf-8", len(data), extra)
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            # A browser may close a pending history/JSON request during scene
            # switches or navigation. Treat it as a disconnected client, not
            # as a malformed request that needs a second failing response.
            return

    def _error(self, status: int, message: str, code: str = "ERROR", extra: dict | None = None) -> None:
        value = {"error": message, "code": code}
        value.update(extra or {})
        self._json(value, status)

    def _authorized(self) -> bool:
        if self.read_only:
            self._error(403, "Deze gedeelde sessie is alleen-lezen", "READ_ONLY")
            return False
        if self.token and self.headers.get("X-Workbench-Token") != self.token and self.headers.get("Authorization") != "Bearer " + self.token:
            self._error(403, "Geldig editor-token vereist", "TOKEN_REQUIRED")
            return False
        return True

    def _body(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise ValueError("Ongeldige Content-Length") from exc
        if length <= 0 or length > MAX_BODY:
            raise ValueError("Body ontbreekt of is te groot")
        if "application/json" not in self.headers.get("Content-Type", ""):
            raise ValueError("Content-Type moet application/json zijn")
        value = json.loads(self.rfile.read(length))
        if not isinstance(value, dict):
            raise ValueError("JSON-body moet een object zijn")
        return value

    def do_OPTIONS(self) -> None:
        self._headers(204, "text/plain", 0, {"Allow": "GET, POST, OPTIONS"})

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)
        try:
            if path == "/api/health":
                self._json({"ok": True, "tool": TOOL_NAME, "version": core.TOOL_VERSION, "format": core.FORMAT, "schemaVersion": core.SCHEMA_VERSION, "generation": "disabled", "readOnly": self.read_only, "authRequired": bool(self.token), "sequence": ["MEASURE", "VALIDATE", "APPROVE", "GENERATE"]})
            elif path == "/api/projects":
                self._json({"projects": self.store.projects()})
            elif path == "/api/project":
                pid = query.get("id", ["demo"])[0]
                result = self.store.load(pid)
                result["presence"] = self.hub.presence(pid)
                self._json(result)
            elif path == "/api/history":
                pid = query.get("id", ["demo"])[0]
                self._json({"items": self.store.history_items(pid)})
            elif path == "/api/asset":
                self._asset(query)
            elif path == "/api/export":
                pid = query.get("id", ["demo"])[0]
                result = self.store.load(pid)
                data = json.dumps(result["document"], ensure_ascii=False, indent=2, allow_nan=False).encode("utf-8")
                self._headers(200, "application/json; charset=utf-8", len(data), {"Content-Disposition": f'attachment; filename="{pid}.measurefirst.json"'})
                self.wfile.write(data)
            elif path == "/api/events":
                self._events(query)
            elif path == "/api/schema":
                self._static_file(self.web.parent / "schema" / "project.schema.json", "application/json; charset=utf-8")
            elif path in ("/", "/index.html"):
                self._static_file(self.web / "index.html", "text/html; charset=utf-8")
            elif path in ("/app.js", "/styles.css"):
                self._static_file(self.web / path[1:], mimetypes.guess_type(path)[0] or "text/plain")
            else:
                self._error(404, "Niet gevonden", "NOT_FOUND")
        except Conflict as exc:
            self._error(409, str(exc), "REVISION_CONFLICT")
        except ReviewBlocked as exc:
            self._error(409, str(exc), exc.code, {"report": exc.report} if exc.report else None)
        except (ValueError, KeyError, TypeError, OSError, json.JSONDecodeError) as exc:
            self._error(400, str(exc), "BAD_REQUEST")

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            if path == "/api/presence":
                body = self._body()
                pid = str(body.get("id", "demo"))
                self.store.load(pid)  # validate project id
                self.hub.select(pid, str(body.get("clientId", "")), body.get("selection"))
                self._json({"ok": True})
                return
            if not self._authorized():
                return
            body = self._body()
            pid = str(body.get("id", ""))
            revision = int(body.get("baseRevision", -1))
            editor = str(body.get("editor", "agent"))[:80]
            if path == "/api/draft":
                result = self.store.save(pid, revision, body.get("document"), editor)
            elif path == "/api/measure":
                result, report = self.store.measure(pid, revision, str(body.get("by", "")), str(body.get("note", "")), editor)
                result["report"] = report
            elif path == "/api/validate":
                result, report = self.store.validate(pid, revision, editor)
                result["report"] = report
            elif path == "/api/approve":
                result = self.store.approve(pid, revision, str(body.get("decision", "")), str(body.get("by", "")), str(body.get("note", "")))
            elif path == "/api/generate":
                current = self.store.load(pid)
                if revision != current["revision"]:
                    raise Conflict("Revisieconflict; ververs vóór een generatieverzoek")
                result = core.generation_request(current["document"], str(body.get("confirmation", "")))
                self._json(result, 409)
                return
            elif path == "/api/import":
                result = self.store.import_project(body.get("document"), editor)
                pid = result["document"]["id"]
            else:
                self._error(404, "Niet gevonden", "NOT_FOUND")
                return
            self.hub.publish(pid, {"type": "document", "project": pid, "revision": result["revision"], "editor": editor, "document": result["document"]})
            self._json(result)
        except Conflict as exc:
            self._error(409, str(exc), "REVISION_CONFLICT")
        except ReviewBlocked as exc:
            self._error(409, str(exc), exc.code, {"report": exc.report} if exc.report else None)
        except (ValueError, KeyError, TypeError, OSError, json.JSONDecodeError) as exc:
            self._error(400, str(exc), "BAD_REQUEST")

    def _asset(self, query: dict) -> None:
        if not self.store.beacon:
            raise ValueError("Geen BEACON9-adapter geconfigureerd")
        pid = query.get("project", [""])[0]
        if not pid.startswith("beacon9-"):
            raise ValueError("Alleen adapter-assets zijn beschikbaar")
        key = pid[len("beacon9-"):]
        filename = unquote(query.get("file", [""])[0])
        path = self.store.beacon.asset_path(key, filename)
        self._static_file(path, mimetypes.guess_type(str(path))[0] or "application/octet-stream")

    def _static_file(self, path: Path, content_type: str) -> None:
        data = path.resolve().read_bytes()
        self._headers(200, content_type, len(data))
        self.wfile.write(data)

    def _events(self, query: dict) -> None:
        pid = query.get("id", ["demo"])[0]
        self.store.load(pid)
        name = query.get("name", ["Kijker"])[0][:50]
        color = query.get("color", ["#8ea7ff"])[0][:20]
        client_id, q = self.hub.join(pid, name, color)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache, no-store")
        self.send_header("Connection", "keep-alive")
        self.send_header("X-Accel-Buffering", "no")
        self.end_headers()
        try:
            ready = {"clientId": client_id, "project": pid, "revision": self.store.load(pid)["revision"]}
            self.wfile.write(("event: ready\ndata: " + json.dumps(ready, ensure_ascii=False) + "\n\n").encode())
            self.wfile.flush()
            while True:
                try:
                    event = q.get(timeout=15)
                    payload = json.dumps(event, ensure_ascii=False, allow_nan=False)
                    self.wfile.write(("event: " + str(event.get("type", "message")) + "\ndata: " + payload + "\n\n").encode())
                except queue.Empty:
                    self.wfile.write(b": heartbeat\n\n")
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, OSError):
            pass
        finally:
            self.hub.leave(pid, client_id)


def discover_beacon(root: Path) -> Path | None:
    candidates = []
    if os.environ.get("BEACON9_ROOT"):
        candidates.append(Path(os.environ["BEACON9_ROOT"]))
    candidates.extend([root / "t02-2d-proef", root / ".cache/beacon9-closeup-work/restored/t02-2d-proef", root.parent / "t02-2d-proef"])
    for candidate in candidates:
        if (candidate / "project/assets/painted").is_dir():
            return candidate.resolve()
    return None


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default=os.environ.get("HOST", "0.0.0.0"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8120")))
    parser.add_argument("--data", type=Path, default=Path(os.environ.get("MAPPING_WORKBENCH_DATA", str(root / ".cache/measurefirst-work"))))
    parser.add_argument("--beacon9-root", type=Path, default=None)
    parser.add_argument("--token", default=os.environ.get("MAPPING_WORKBENCH_TOKEN"))
    parser.add_argument("--read-only", action="store_true", default=os.environ.get("MAPPING_WORKBENCH_READ_ONLY") == "1")
    args = parser.parse_args()
    beacon_root = args.beacon9_root or discover_beacon(root)
    beacon = Beacon9Adapter(beacon_root) if beacon_root else None
    Handler.store = Store(args.data, beacon)
    Handler.hub = Hub()
    Handler.web = Path(__file__).resolve().parent / "web"
    Handler.token = args.token or None
    Handler.read_only = args.read_only
    if not Handler.token and not Handler.read_only:
        Handler.token = secrets.token_urlsafe(24)
        token_path = args.data.resolve() / "editor-token.txt"
        token_path.parent.mkdir(parents=True, exist_ok=True)
        token_path.write_text(Handler.token + "\n", encoding="utf-8")
        try:
            token_path.chmod(0o600)
        except OSError:
            pass
        print("Editor-token geschreven naar " + str(token_path), flush=True)
    print(f"{TOOL_NAME} · http://{args.host}:{args.port} · data={args.data} · beacon9={beacon_root or 'none'} · read_only={Handler.read_only} · generation=disabled", flush=True)
    httpd = ThreadingHTTPServer((args.host, args.port), Handler)
    httpd.daemon_threads = True
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
