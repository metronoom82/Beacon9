from __future__ import annotations

import http.client
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[3]
WORKBENCH = ROOT / "tools" / "mapping-workbench"
sys.path.insert(0, str(WORKBENCH))

import core  # noqa: E402
import server  # noqa: E402
from adapter_beacon9 import Beacon9Adapter  # noqa: E402


BEACON_ROOT = ROOT / ".cache" / "beacon9-closeup-work" / "restored" / "t02-2d-proef"


def valid_project(project_id: str = "synthetic") -> dict:
    document = core.new_project(project_id, "Synthetic review fixture", "Test game", "generic")
    scene = document["scenes"][0]
    scene.update({"id": "SYN", "name": "Synthetic scene"})
    scene["canvas"] = {"width": 200, "height": 200, "units": "px", "origin": "top-left", "x": "right", "y": "down"}
    scene["player"].update({"radius": 5, "spawn": [30, 30], "probe": [30, 30], "scaleNear": 1, "scaleFar": 1, "depthY": [0, 200]})
    scene["elements"] = [{
        "id": "walk-1", "name": "Synthetic walkable area", "layer": "walk",
        "geometry": {"kind": "polygon", "points": [[0, 0], [200, 0], [200, 200], [0, 200]]},
        "verification": "measured", "evidence": "Synthetic fixture coordinates", "notes": "",
        "required": True, "visible": True, "locked": False, "sourcePath": None,
        "metadata": {}, "interaction": {},
    }]
    for item in scene["checklist"]:
        item.update({"status": "not_applicable", "notes": "Synthetic fixture has no runtime, devices, or art scope."})
    scene["devices"] = []
    scene["cameras"] = []
    scene["animations"] = []
    scene["routes"] = []
    return document


class CoreTests(unittest.TestCase):
    def test_circle_clearance_requires_active_walk_and_ignores_reference_sidecars(self):
        demo_scene = core.demo_project()["scenes"][0]
        unsafe_probe = demo_scene["player"]["probe"]
        self.assertEqual(unsafe_probe, [360.0, 459.0])
        self.assertEqual(demo_scene["player"]["radius"], 9)
        self.assertIn("lichaam met radius past niet binnen loopvlak", core._circle_clearance(unsafe_probe, 9, demo_scene))

        scene = core.empty_scene("SYN", "synthetic", 100, 100)
        scene["player"]["radius"] = 4
        self.assertIn("actief loopvlak ontbreekt", core._circle_clearance([50, 50], 4, scene))
        scene["elements"] = [
            {"id": "side-walk", "layer": "walk", "geometry": {"kind": "polygon", "points": [[0, 0], [100, 0], [100, 100], [0, 100]]}, "metadata": {"referenceOnly": True}},
            {"id": "side-collision", "layer": "collision", "geometry": {"kind": "rect", "x": 40, "y": 40, "width": 20, "height": 20}, "metadata": {"referenceOnly": True}},
        ]
        self.assertEqual(core._walk_geometries(scene), [])
        self.assertEqual(core._collision_geometries(scene), [])
        self.assertIn("actief loopvlak ontbreekt", core._circle_clearance([50, 50], 4, scene))

    def test_per_scene_geometry_checks_do_not_inherit_previous_scene_errors(self):
        document = valid_project()
        second = json.loads(json.dumps(document["scenes"][0]))
        second["id"] = "SYN2"
        second["name"] = "Second scene"
        document["scenes"].append(second)
        document["scenes"][0]["player"]["spawn"] = [300, 300]
        report = core.validate_document(document)
        checks = {item["id"]: item["passed"] for item in report["checks"]}
        self.assertFalse(checks["SYN:geometry"])
        self.assertTrue(checks["SYN2:geometry"])

    def test_measurement_validation_approval_are_hash_bound(self):
        with tempfile.TemporaryDirectory() as temp:
            store = server.Store(Path(temp), None)
            imported = store.import_project(valid_project(), "importer")
            project_id = imported["document"]["id"]
            # Imports never retain checklist or geometry attestations.
            self.assertEqual(imported["document"]["scenes"][0]["checklist"][0]["status"], "open")
            self.assertEqual(imported["document"]["scenes"][0]["elements"][0]["verification"], "open")
            self.assertEqual(imported["document"]["measurement"]["status"], "open")
            current = store.load(project_id)
            draft = current["document"]
            scene = draft["scenes"][0]
            scene["elements"][0].update({"verification": "measured", "evidence": "Synthetic fixture coordinates"})
            for item in scene["checklist"]:
                item.update({"status": "not_applicable", "notes": "Synthetic test scope only."})
            saved = store.save(project_id, current["revision"], draft, "mapper")
            self.assertEqual(saved["revision"], 2)
            with self.assertRaises(server.ReviewBlocked):
                store.validate(project_id, saved["revision"], "reviewer")
            with self.assertRaises(server.ReviewBlocked):
                store.approve(project_id, saved["revision"], "approved", "reviewer", "No early approval")
            measured, report = store.measure(project_id, saved["revision"], "meter", "All fixture N/A choices are synthetic.", "meter")
            self.assertTrue(report["passed"], report["errors"])
            validated, validation_report = store.validate(project_id, measured["revision"], "validator")
            self.assertTrue(validation_report["passed"], validation_report["errors"])
            approved = store.approve(project_id, validated["revision"], "approved", "reviewer", "Synthetic gate fixture only; no real game approval.")
            self.assertEqual(approved["document"]["gate"]["approval"]["status"], "approved")
            self.assertEqual(approved["document"]["gate"]["generation"]["status"], "blocked")
            mutated = json.loads(json.dumps(approved["document"]))
            mutated["scenes"][0]["notes"] = "Changed after review"
            changed = store.save(project_id, approved["revision"], mutated, "mapper")
            self.assertEqual(changed["document"]["measurement"]["status"], "open")
            self.assertEqual(changed["document"]["validation"]["status"], "not_run")
            self.assertEqual(changed["document"]["approval"]["status"], "pending")
            self.assertEqual(changed["document"]["gate"]["generation"]["status"], "blocked")

    def test_import_clears_forged_review_claims_and_unknown_beacon9_ids_remain_generic(self):
        with tempfile.TemporaryDirectory() as temp:
            adapter = Beacon9Adapter(BEACON_ROOT) if BEACON_ROOT.is_dir() else None
            store = server.Store(Path(temp), adapter)
            document = valid_project("beacon9-NOT-A-SCENE")
            document["measurement"] = {"status": "registered", "contentHash": "forged", "by": "attacker"}
            document["approval"] = {"status": "approved", "contentHash": "forged", "by": "attacker"}
            document["generationAdapter"] = {"name": "forged"}
            document["scenes"][0]["checklist"][0].update({"status": "done", "evidence": "forged evidence"})
            document["scenes"][0]["elements"][0].update({"verification": "measured", "evidence": "forged evidence"})
            result = store.import_project(document, "importer")
            project_id = result["document"]["id"]
            self.assertEqual(project_id, "beacon9-NOT-A-SCENE")
            loaded = store.load(project_id)
            self.assertFalse(loaded["readOnlySource"])
            self.assertIsNone(loaded["document"]["generationAdapter"])
            self.assertEqual(loaded["document"]["measurement"]["status"], "open")
            self.assertEqual(loaded["document"]["approval"]["status"], "pending")
            self.assertFalse(loaded["sourceChanged"])
            # Import is a deliberate local copy, not an active adapter binding;
            # merely retaining read-only provenance must not create a write lock.
            self.assertIsNone(loaded["sourceHash"])
            self.assertEqual(loaded["document"]["scenes"][0]["checklist"][0]["status"], "open")
            self.assertEqual(loaded["document"]["scenes"][0]["elements"][0]["verification"], "open")

    def test_source_hash_change_blocks_writes(self):
        class MutableAdapter:
            digest = "source-hash-one"

            def available(self):
                return True

            def projects(self):
                return [{"id": "beacon9-X", "key": "X", "name": "Fake adapter"}]

            def load(self, key):
                document = valid_project("beacon9-X")
                document["scenes"][0]["source"] = {"adapter": "fake", "readOnly": True, "raw": {"immutable": True}}
                return document

            def source_hash(self, key):
                return self.digest

        with tempfile.TemporaryDirectory() as temp:
            adapter = MutableAdapter()
            store = server.Store(Path(temp), adapter)
            current = store.load("beacon9-X")
            draft = current["document"]
            draft["name"] = "Edited proposal"
            saved = store.save("beacon9-X", current["revision"], draft, "mapper")
            self.assertFalse(saved["sourceChanged"])
            adapter.digest = "source-hash-two"
            changed = store.load("beacon9-X")
            self.assertTrue(changed["sourceChanged"])
            with self.assertRaises(server.Conflict):
                store.save("beacon9-X", changed["revision"], changed["document"], "mapper")
            local_store = server.Store(Path(temp) / "local", adapter)
            local = valid_project("beacon9-X")
            local["scenes"][0]["source"] = {"adapter": "fake", "readOnly": True, "raw": {"immutable": True}}
            imported = local_store.import_project(local, "mapper")
            local_id = imported["document"]["id"]
            self.assertNotEqual(local_id, "beacon9-X")
            reloaded = local_store.load(local_id)
            self.assertFalse(reloaded["sourceChanged"])
            self.assertIsNone(reloaded["sourceHash"])
            local_draft = reloaded["document"]
            local_draft["name"] = "Edited local copy"
            self.assertEqual(local_store.save(local_id, reloaded["revision"], local_draft, "mapper")["revision"], imported["revision"] + 1)

    @unittest.skipUnless(BEACON_ROOT.is_dir(), "read-only BEACON9 source fixtures are not mounted")
    def test_beacon_adapter_source_and_sidecar_fingerprints_are_stable(self):
        adapter = Beacon9Adapter(BEACON_ROOT)
        for key in ("T02", "N03", "S04"):
            first = adapter.source_hash(key)
            second = adapter.source_hash(key)
            self.assertEqual(first, second)
            document = adapter.load(key)
            scene = document["scenes"][0]
            self.assertTrue(scene["source"]["readOnly"])
            self.assertEqual(scene["source"]["combinedSha256"], first)
            self.assertEqual(document["generationAdapter"], None)
            self.assertTrue(all(element["metadata"].get("referenceOnly") and not element["visible"] for element in scene["elements"] if element["sourcePath"].startswith("sidecar:")))
        with tempfile.TemporaryDirectory() as temp:
            store = server.Store(Path(temp), adapter)
            current = store.load("beacon9-T02")
            draft = current["document"]
            draft["scenes"][0]["notes"] += " Save-path regression test."
            saved = store.save("beacon9-T02", current["revision"], draft, "test editor")
            self.assertEqual(saved["revision"], 1)
            self.assertFalse(saved["sourceChanged"])


class HttpTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.store = server.Store(Path(self.temp.name) / "data", None)
        Handler = type("TestHandler", (server.Handler,), {})
        Handler.store = self.store
        Handler.hub = server.Hub()
        Handler.web = WORKBENCH / "web"
        Handler.token = "test-editor-token"
        Handler.read_only = False
        self.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        self.port = self.httpd.server_address[1]
        self.base = f"http://127.0.0.1:{self.port}"

    def tearDown(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        self.temp.cleanup()

    def request(self, path: str, method: str = "GET", payload: dict | None = None, token: bool = True):
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        headers = {}
        if data is not None:
            headers["Content-Type"] = "application/json"
        if token:
            headers["X-Workbench-Token"] = "test-editor-token"
        req = Request(self.base + path, data=data, headers=headers, method=method)
        try:
            with urlopen(req, timeout=3) as response:
                body = response.read()
                content_type = response.headers.get("Content-Type", "")
                return response.status, json.loads(body) if "application/json" in content_type else body
        except HTTPError as error:
            body = error.read()
            return error.code, json.loads(body) if body else {}

    def test_json_response_ignores_disconnected_client(self):
        class ClosedStream:
            def write(self, data):
                raise BrokenPipeError("client closed")

        handler = object.__new__(server.Handler)
        handler._headers = lambda *args, **kwargs: None
        handler.wfile = ClosedStream()
        server.Handler._json(handler, {"ok": True})

    def test_static_health_schema_auth_and_revision_conflict(self):
        status, health = self.request("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(health["sequence"], ["MEASURE", "VALIDATE", "APPROVE", "GENERATE"])
        status, page = self.request("/")
        self.assertEqual(status, 200)
        self.assertIn(b"MeasureFirst", page)
        status, app = self.request("/app.js")
        self.assertEqual(status, 200)
        self.assertIn(b"function finishRoute", app)
        status, schema = self.request("/api/schema")
        self.assertEqual(status, 200)
        self.assertEqual(schema["$schema"], "https://json-schema.org/draft/2020-12/schema")
        status, body = self.request("/api/draft", "POST", {"id": "demo", "baseRevision": 0, "document": core.demo_project()}, token=False)
        self.assertEqual(status, 403)
        self.assertEqual(body["code"], "TOKEN_REQUIRED")

        status, imported = self.request("/api/import", "POST", {"document": valid_project("http-project"), "editor": "test"})
        self.assertEqual(status, 200)
        project_id = imported["document"]["id"]
        base_revision = imported["revision"]
        draft = imported["document"]
        draft["name"] = "First saved revision"
        status, saved = self.request("/api/draft", "POST", {"id": project_id, "baseRevision": base_revision, "document": draft, "editor": "test"})
        self.assertEqual(status, 200)
        stale = json.loads(json.dumps(draft)); stale["name"] = "Stale edit"
        status, conflict = self.request("/api/draft", "POST", {"id": project_id, "baseRevision": base_revision, "document": stale, "editor": "other"})
        self.assertEqual(status, 409)
        self.assertEqual(conflict["code"], "REVISION_CONFLICT")
        status, history = self.request("/api/history?id=" + project_id)
        self.assertEqual(status, 200)
        self.assertEqual(history["items"][0]["revision"], base_revision)

    def test_http_measure_validate_approve_generate_sequence_and_invalidation(self):
        status, imported = self.request("/api/import", "POST", {"document": valid_project("http-review"), "editor": "importer"})
        self.assertEqual(status, 200)
        project_id = imported["document"]["id"]
        revision = imported["revision"]
        status, early = self.request("/api/validate", "POST", {"id": project_id, "baseRevision": revision, "editor": "validator"})
        self.assertEqual(status, 409)
        self.assertEqual(early["code"], "MEASUREMENT_REQUIRED")

        draft = imported["document"]
        scene = draft["scenes"][0]
        scene["elements"][0].update({"verification": "measured", "evidence": "Synthetic test fixture coordinates"})
        for item in scene["checklist"]:
            item.update({"status": "not_applicable", "notes": "Synthetic HTTP gate test only."})
        status, saved = self.request("/api/draft", "POST", {"id": project_id, "baseRevision": revision, "document": draft, "editor": "mapper"})
        self.assertEqual(status, 200)
        status, measured = self.request("/api/measure", "POST", {"id": project_id, "baseRevision": saved["revision"], "by": "meter", "note": "Synthetic measurement only.", "editor": "meter"})
        self.assertEqual(status, 200, measured)
        self.assertTrue(measured["report"]["passed"])
        status, validated = self.request("/api/validate", "POST", {"id": project_id, "baseRevision": measured["revision"], "editor": "validator"})
        self.assertEqual(status, 200, validated)
        self.assertTrue(validated["report"]["passed"])
        status, approved = self.request("/api/approve", "POST", {"id": project_id, "baseRevision": validated["revision"], "decision": "approved", "by": "reviewer", "note": "Synthetic test fixture; no real game approval."})
        self.assertEqual(status, 200, approved)
        self.assertEqual(approved["document"]["gate"]["approval"]["status"], "approved")
        status, generation = self.request("/api/generate", "POST", {"id": project_id, "baseRevision": approved["revision"], "confirmation": "GENERATE " + approved["document"]["gate"]["contentHash"], "editor": "reviewer"})
        self.assertEqual(status, 409)
        self.assertFalse(generation["allowed"])
        self.assertEqual(generation["error"], "GENERATION_GATE_BLOCKED")

        changed = json.loads(json.dumps(approved["document"]))
        changed["scenes"][0]["notes"] = "Changed after the approved fixture revision"
        status, reopened = self.request("/api/draft", "POST", {"id": project_id, "baseRevision": approved["revision"], "document": changed, "editor": "mapper"})
        self.assertEqual(status, 200)
        self.assertEqual(reopened["document"]["measurement"]["status"], "open")
        self.assertEqual(reopened["document"]["approval"]["status"], "pending")
        status, stale_validation = self.request("/api/validate", "POST", {"id": project_id, "baseRevision": reopened["revision"], "editor": "validator"})
        self.assertEqual(status, 409)
        self.assertEqual(stale_validation["code"], "MEASUREMENT_REQUIRED")

    def test_sse_presence_and_project_selection(self):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        connection.request("GET", "/api/events?" + urlencode({"id": "demo", "name": "SSE test", "color": "#5bd6d0"}))
        response = connection.getresponse()
        self.assertEqual(response.status, 200)
        lines = []
        while True:
            line = response.fp.readline()
            if not line or line in (b"\n", b"\r\n"):
                break
            lines.append(line.decode("utf-8"))
        self.assertTrue(any(line.startswith("event: ready") for line in lines), lines)
        data_line = next(line for line in lines if line.startswith("data: "))
        client_id = json.loads(data_line[6:])["clientId"]
        status, body = self.request("/api/presence", "POST", {"id": "demo", "clientId": client_id, "selection": {"sceneId": "DEMO", "cursor": [12, 34]}})
        self.assertEqual(status, 200)
        self.assertTrue(body["ok"])
        event_lines = []
        while True:
            line = response.fp.readline()
            if not line:
                break
            event_lines.append(line.decode("utf-8"))
            if line in (b"\n", b"\r\n") and any(item.startswith("event: presence") for item in event_lines):
                break
        self.assertTrue(any(line.startswith("event: presence") for line in event_lines), event_lines)
        response.close()
        connection.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
