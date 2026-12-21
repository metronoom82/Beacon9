# MeasureFirst Mapping Workbench

A small, dependency-free mapping editor for preserving source provenance and collecting explicit, hash-bound measurements. The current adapter is read-only for BEACON9 T02, N03, and S04. All edits, history, and review records are stored as MeasureFirst drafts; source scenes, sidecars, art, and game/runtime files are never written by this workbench.

> The gate is **Measure → Validate → Approve → Generate**. Import, geometry checks, route sampling, JSON Schema validation, and static validation are not art approval, Godot validation, runtime apply, performance testing, or a playtest. This version contains no generator and leaves generation disabled.

## Run the local server

From the repository root:

```sh
python3 tools/mapping-workbench/server.py --host 0.0.0.0 --port 8120
```

The server looks for the restored BEACON9 project in the workspace cache by default. If the project is elsewhere, pass its root (the directory containing `project/assets/painted` and optionally `geometry/`):

```sh
python3 tools/mapping-workbench/server.py \
  --beacon9-root /path/to/t02-2d-proef \
  --data /path/to/measurefirst-work \
  --host 0.0.0.0 --port 8120
```

Open `http://127.0.0.1:8120` locally. The server binds to all interfaces by default so a trusted LAN/reverse-proxy preview can reach it. It is plain HTTP; do not expose it to an untrusted network. Read endpoints and source assets are public to anyone who can reach the listener. The editor token protects write endpoints only.

On first writable startup, the server creates a random editor token in `<data-dir>/editor-token.txt` with owner-only permissions where supported. Paste it into **Editor-token** in the browser. You can instead provide `MAPPING_WORKBENCH_TOKEN` through your local process environment or start a view-only server with `--read-only`. Do not commit the data directory or token. The default draft store is `.cache/measurefirst-work/`.

## Browser editor

- Choose a scene/project at the top. T02/N03/S04 keep their scene JSON and sidecars as read-only provenance; scene edits are mapping proposals.
- Pick an active layer, then draw a point, segment, rectangle, polygon, or OPEN route. Select and drag geometry or vertices; use the inspector for numeric coordinates, metadata, devices, parts, cameras, routes, and animation anchors. **New camera and animation anchors start OPEN.**
- Toggle reference art, the empty raster, player/radius, and sidecar/reference overlays independently. Source/sidecar reference-only geometry is not included in active walk/collision checks.
- Checklist evidence and N/A explanations are explicit. A human must register measurement, run server-side validation, and explicitly approve the saved revision. Any design edit invalidates prior review steps.
- Local edits autosave to a revision. A stale revision is rejected; the UI does not silently merge. Use Export to preserve an unsaved local copy, then reload and merge deliberately.
- SSE shares presence, cursors/selections, and saved revisions between browsers. It is not an identity or approval system.
- JSON export is a portable project document. The server protects source/workflow fields and ignores client-supplied review state. Import resets embedded measurement/approval claims to OPEN.

Keys: `V` select, `P` polygon, `R` rectangle, `M` point, `L` segment, `T` route, `H` pan. `Enter`/double-click closes a polygon or route; `Escape` cancels; wheel zooms; Space+drag pans. The snap checkbox rounds canvas edits to the displayed snap interval.

## CLI

```sh
# Inspect discovered read-only scenes and source fingerprints
python3 tools/mapping-workbench/cli.py projects --beacon9-root /path/to/t02-2d-proef

# Export a fresh, unapproved adapter document without writing to the source project
python3 tools/mapping-workbench/cli.py export-beacon9 T02 --output /tmp/T02.measurefirst.json

# Hash design content, or run static checks (exit 1 means checks are incomplete/failed)
python3 tools/mapping-workbench/cli.py hash /tmp/T02.measurefirst.json
python3 tools/mapping-workbench/cli.py validate /tmp/T02.measurefirst.json
```

The JSON Schema is served at `/api/schema` and stored at `schema/project.schema.json`. The CLI static validator is stricter than schema validation: it checks geometry, route samples, mapping evidence, and the current measurement gate, but never certifies runtime behavior.

## HTTP API

- `GET /api/health`, `/api/projects`, `/api/project?id=…`, `/api/schema`, `/api/history?id=…`, `/api/export?id=…`, `/api/asset?project=…&file=…`
- `GET /api/events?id=…` — Server-Sent Events: `ready`, `presence`, and `document`
- `POST /api/presence` — transient cursor/selection presence (no write token)
- Token-protected JSON `POST /api/import`, `/api/draft`, `/api/measure`, `/api/validate`, `/api/approve`, `/api/generate`

`/api/generate` is fail-closed and returns a blocked response; it never starts an art job. No endpoint launches Godot or applies data to a game.

## Tests

```sh
python3 -m unittest discover -s tools/mapping-workbench/tests -v
python3 -m py_compile tools/mapping-workbench/*.py
node --check tools/mapping-workbench/web/app.js
```

The test suite uses temporary draft/history directories and an ephemeral local HTTP server. BEACON9 adapter tests are skipped if the restored source fixture is not mounted.
