# O-01 Gate 4 review status v0.1

- **Datum:** 2026-12-19
- **Status:** `GATE3_DISPOSABLE_PASS / GATE4_REVIEW_OPEN / PHYSICAL_FIT_NOT_EVALUATED / ART_NOT_APPROVED / NATIVE_PERFORMANCE_NOT_CERTIFIED`
- **Review scope:** current Godot Web build in `integration/t02-o01-runtime-check/`, existing O-01 digital measurement package, and four real-WebGL QA captures. This is not a physical survey, final art review sign-off, or production integration approval.

## 1. Autonomous access/topology decision

Keep the existing **QA-only direct menu entry** and direct QA return to T-02. Do not add a player-facing door, room route, normal spawn, or topology connection. O-01 has no approved entrance/exit, and preserving the existing T-02 ↔ N-03 ↔ S-04 topology is the only safe default. No room topology was changed.

## 2. Physical dimensions and fit

**Result: `NOT_EVALUATED`; no physical-fit approval issued.** The available values do not support a physical pass:

- The independent raster audit derives an O-01 nominal outer plan contour of approximately **5.195 × 6.000 m** from the drawing's 5 m scale bar. This is a plan-outline measurement, not a finished-face/net room survey. The printed **2.94 m** height is text only; it is not a measured clear height.
- The Godot blockout is **720 × 540 relative units** and has no valid relative-unit-to-millimetre transform. The raster plan and the ¾-view blockout cannot be mapped by canvas dimensions alone.
- The conditional fit sheet has **18/18 `NOT_EVALUABLE`** results. The site-measurement capture has **47 rows and 0 populated measured-value cells**.
- The listed IBM PC/AT 5170, HP Z800 and WINBOT envelopes are product/archive references, not a set of selected, installed SKUs. A case envelope does not establish its feet, support, mount, cable/air clearance, access, movement sweep, or removal route. Monitor and OP-03 dimensions/mounts are also incomplete or unselected.

The missing close-out evidence is an approved as-built/CAD or authorised field survey; net room/bay and doorway measurements in all relevant axes; a datum plus three non-collinear scale anchors; exact installed SKU/configuration and mounting; support/load ratings; service, airflow, cable and operator clearances; and a measured transport/turning route. Until that evidence exists, nominal plan sizes and arithmetic comparisons must not be described as proof of fit. No request is made for the user to personally measure the room.

Evidence records: `BEACON9_OPERATOR_ROOM_SOURCE_PLAN_RASTER_MEASUREMENTS_V0_2.csv`, `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_CAPTURE_V0_1.csv`, `BEACON9_OPERATOR_ROOM_CONDITIONAL_FIT_CALCULATION_V0_1.csv`, `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_SHEET_V0_1.md` and `BEACON9_OPERATOR_ROOM_O01_DIGITAL_REMEASUREMENT_V0_2.md`.

## 3. Runtime art and occlusion review

**Result: visually inspected; final art and occlusion remain `NOT_APPROVED`.** The actual WebGL screenshots are local QA captures from a fresh browser context, using the labelled QA entry:

- `integration/t02-o01-runtime-check/build/o01-art-review-ibm.png`
- `integration/t02-o01-runtime-check/build/o01-art-review-ibm-panel.png`
- `integration/t02-o01-runtime-check/build/o01-art-review-hp.png`
- `integration/t02-o01-runtime-check/build/o01-art-review-winbot.png`
- `integration/t02-o01-runtime-check/build/o01-art-review-winbot-aw3225qf.png`

Findings:

1. `o01_room_art.gd` draws procedural vector/blockout shapes and labels, not the final painted room art. The rendered canvas itself labels the room `RELATIVE BLOCKOUT · QA ONLY · SCALE NOT MEASURED`; the rendering pass is not art approval.
2. The WINBOT primary-monitor footprint overlaps the route-display footprint by **529.4 relative square units (24.62% of the route display)**. The optional AW3225QF state still overlaps it by **119.7 R² (5.57%)**. The WebGL captures confirm visible face overlap. The IBM and HP primary states have no route/primary footprint overlap in the current digital audit. These are relative-layout findings, not physical measurements.
3. The sidecar's `screen-housing-occlusion` polygon is not a validated production mask. The raster audit finds that it geometrically contains **100% of the route, primary and comms screen-face polygons in all four states**. `o01_room_art.gd` draws the monitor faces and console blockout but does not implement reviewed screen cut-outs for that broad housing mask. The audit/status is documented in `BEACON9_OPERATOR_ROOM_BULK_AUDIT_V0_1.md` and `BEACON9_OPERATOR_ROOM_O01_DIGITAL_REMEASUREMENT_V0_2.md`. Visibility/readability across all four states remains unresolved.
4. The right-side `SERVICE / O-01` label extends beyond the 720 px canvas and is visibly clipped. It is recorded as a blockout presentation defect, not silently accepted as final art.

No display footprint, mask, console geometry, or physical placement was automatically shifted to hide these issues. Any art correction must be reviewed across all four states and should remain separate from physical-fit approval.

## 4. Native performance and platform

**Result: not certified and not benchmarked on a target machine.** The 49/49 browser walkthrough used headless Chromium with software WebGL/SwiftShader. The sandbox has no `DISPLAY` and no Xvfb executable, and no native target hardware/OS acceptance profile is defined. Headless logic tests and browser FPS are not native-rendering or Windows performance proof. A meaningful benchmark requires a named target, build configuration, workload and acceptance threshold on that target.

## 5. Gate 4 disposition

- Gate 3 remains **PASS in the disposable copy only**: headless runtime 106/106 and WebGL keyboard/mouse walkthrough 49/49; T-02 browser regression 25/25. Reports: `integration/t02-o01-runtime-check/O01_GATE3_TEST_REPORT.json`, `integration/t02-o01-runtime-check/O01_WEB_RUNTIME_REPORT.json` and `integration/t02-o01-runtime-check/t02-2d-proef/herstart_t02/nieuw_ontwerp/RUNTIME_CHECKS.json`.
- The protected source copy and its saves remain untouched. Do not promote the O-01 runtime or alter production topology/save bases until the review evidence above is supplied and reviewed.
- Gate 4 can close only after: (a) physical survey/SKU/support/clearance review, (b) accepted art and explicit occlusion treatment, (c) an approved player-access decision if any route is proposed, and (d) target-platform performance tests where required. Until then: QA-only access, `NOT_EVALUATED` physical fit, unapproved blockout art, and no native performance claim.
