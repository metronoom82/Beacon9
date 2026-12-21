# BEACON 9 — Operator Room
## Bulk art-preparation pack v0.1

**Status: all 24/24 image candidates are present; review and production gates remain open.** AI #1's seven candidates were imported from its Drive ZIP; AI #2's seven expected candidates were imported from the Drive intake folder tree. All 14 external PNGs passed real-alpha checks and remain unapproved visual candidates. AI #2's drop included four extra files at already-populated AI #1 paths; they were not imported or used to overwrite existing assets. This pack makes the selected room direction, full asset inventory, per-asset prompt set, output naming and review gates explicit. No production-ready art has been accepted, and no game, mapping, measurements, collision, gameplay, device choices or runtime were changed.

## 1. Stable references and what each one means

- **Selected room direction:** `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png` — option 2, 1824×1376. Use for the station-room setting, large reinforced viewport and broad composition only. It is not a geometry, device-model, collision or pixel-scale source.
- **Approved style references:** `BEACON9_OPERATOR_ROOM_ART_REFS/N03_720.png`, `S04_720.png`, supplementary `T02_ENKEL_720.png` and the copied `ARTSTYLE_REFERENTIE.md` in that directory. These durable, byte-identical references keep the approved BEACON 9 painted-pixel-art style available after the disposable `.cache/` restore is gone. Use them for rendering style only; do not copy their room layouts, doors, characters, labels or equipment.
- **Mapping source:** `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json` — four 720×540 relative-layout canvases, 132 elements, 8 device mappings and 4 reserved viewport-motion slots. Its coordinates remain qualitative/unmeasured.
- **Review board:** `BEACON9_OPERATOR_ROOM_REVIEW_BOARD_V0_3.png` — selected concept and IBM-start-state schematic shown separately, deliberately not overlaid or registered.
- **Legacy image:** `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` is layout history only. Do not use its terrestrial exterior or photorealistic rendering as an art reference.

## 2. Visual direction to preserve

- One coherent ¾-view of an operator room inside an orbital habitat/space station.
- A **large, reinforced, pressure-rated, multi-pane viewport** integrated into the bulkhead; it must read as spacecraft structure, not a tower, airport/control tower or glass atrium.
- Default space is quiet, dark and sparse, with only a few distant stars. **No ship is baked into the empty-space base.** The rare docking ship is a separate sprite/layer.
- Existing BEACON 9 style: hand-painted pixel art with readable pixel clusters and controlled dithering; tactile worn steel; muted blue-gray and aged ivory/beige; restrained mustard; cool ceiling fluorescence, modest warm task light and localized subdued green CRT phosphor. Keep perspective, contact shadows and wear coherent across every asset.
- Keep the work surfaces calm. No extra screens, control banks, plants, clutter, characters, new gameplay objects, mission clues or invented mechanics.
- No AI-generated readable UI text, labels, numbers or logos. Render exact text and screen UI separately from verified game strings/vector assets. Leave any AW3225QF logo zone blank for a later, deliberate vector treatment.

## 3. Batch-generation contract

1. **One asset per image output.** Never request a grid, contact sheet, collage or several unrelated props in one picture. Use separate files so each image can be reviewed and replaced independently.
2. Pass N03/S04 as primary **style-only** references, T02 as supplementary **style-only**, and the selected V03 concept as **setting/composition-only**. For hardware candidates, add a verified model reference before claiming a faithful likeness.
3. Request transparent PNG for isolated cutouts. The generator's alpha must be checked; if alpha is missing or contaminated, manually mask the selected cutout. Do not accept a flat/AI background as final alpha.
4. Keep source-resolution outputs. A 4:3 **720×540 review canvas is provisional** because it matches current BEACON 9 room references; the MeasureFirst 720×540 coordinates themselves are explicitly unmeasured. Do not downsample, trace final masks or declare a native pixel scale until the review gate accepts it.
5. Generate one shared environment set, then state-specific equipment candidates, then screen-face/vector work and the ship sprite. Assemble four state previews from reusable layers; don't let the four independently generated versions drift in architecture or camera.
6. Treat generated hardware as **candidate art** until compared against reliable model imagery and checked against each state's mapping. No AI image establishes fit, mount, connector locations or dimensions.

## 4. Inventory and state coverage

The machine-readable inventory and prompt IDs are in `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`; the copy-ready prompts are in `BEACON9_OPERATOR_ROOM_ART_BULK_PROMPTS_V0_1.md`.

| Batch | Contents | Output approach |
|---|---|---|
| A — Shared environment | room shell, empty-space base, reinforced viewport frame, U-console, chair, fixed control rail and restrained props | Shared modules; no ship and no state-specific computer baked into the shell. |
| B — Equipment candidates | IBM PC/AT 5170 + IBM 5151 candidate; HP Z800 + ZR22w candidate and LP2475w alternate; InWin WINBOT + AW3423DW candidate; optional white AW3225QF monitor | Separate object cutouts; hardware accuracy remains open until source references and fit are reviewed. |
| C — Screen faces | life-support, route, primary-connection and communications panels | Hand-authored/vector UI from existing BEACON 9 semantics; not AI-generated pseudo-text. |
| D — Window event | one distant docking-craft sprite | Separate transparent cutout; no timing, path, trigger or runtime behaviour decided here. |
| E — Inspection candidates | console service-side view plus IBM/HP/WINBOT alternate computer views | Alternate 2D views of the same mapped objects; no cutaway, invented connector or new repair interaction. Hardware fidelity remains blocked by source references. |
| F — Derived production pieces | aperture/mullion mask, console/chair/device occlusion masks, vector screen faces, layer composites and four state preview renders | Trace/derive from reviewed art, existing game UI and measured geometry; do not image-generate masks or infer them from the concept PNG. |

### Four room states

1. `MCR-IBM5170` — IBM PC/AT 5170; IBM 5151 monochrome CRT is a candidate.
2. `MCR-HPZ800` — HP Z800; HP ZR22w is the current candidate and LP2475w remains an alternative.
3. `MCR-WINBOT` — InWin WINBOT; the ordinary monitor is unresolved. AW3423DW is only a prior candidate pending timeframe/fit review.
4. `MCR-WINBOT-AW3225QF` — optional Nexuz-only white AW3225QF monitor variant; not a normal upgrade or required game state.

Shared room geometry is intended to be reused; only the state-specific unit and primary-display art vary. The fourth state stays isolated and optional.

## 5. Bulk prompts and acceptance checks

Each `Pxx` prompt in the prompt file is one standalone output. The image-generation set is **24 separate candidates**, including four alternate service/inspection views, plus four vector screen-face designs and derived masks/composites. All 24 image candidates are now present. P01/P02 are intentionally opaque bases; P03–P10 still fail cutout-alpha QA; the 14 externally supplied P11–P24 assets have real alpha but remain review-only. No production-ready image has been accepted.

For every image candidate, review:

- Style match to N03/S04 at the 720×540 reference scale; pixels remain deliberate, not glossy 3D or smooth vector.
- Correct ¾ orientation, contact shadow and perspective relative to the chosen room concept.
- No Earth, mountain horizon, busy nebula, baked-in docking ship, gibberish text, invented logo or extra interactive device.
- Silhouette reads cleanly when placed in the relative 720×540 schematic; opacity/alpha is clean for overlays.
- Hardware candidates match a separate verified source before their labels or measurements are treated as facts.

## 6. Gates before a final/runtime art pack

These are not silently decided by the selected concept image:

1. Review the board and lock the broad composition/window treatment; request corrections before final asset generation.
2. Decide the project-native art scale/export canvas. 720×540 is a useful provisional review canvas, not a confirmed pixel or physical measurement.
3. Verify the selected monitor candidates, complete-unit models and physical dimensions; resolve the HP and normal WINBOT display alternatives.
4. Measure/approve the final 2D art bounds, viewport mullions/aperture, object silhouettes, collision, walk, close-up framing and occlusion for all four states. The current blockout still has **232 open measurement/verification items**; it has no close-up camera mappings yet.
5. Decide/reuse an existing ambient/time source for ship appearance. The ship motion slot is reserved only; path, frequency, timing, mask and runtime binding are open.
6. Compare generated outputs and derived masks with actual BEACON 9 UI/mechanics. Keep the main interface roles; add no new hack or communication mechanic.

After these gates, generate the production batch from the same prompt set, export/crop the approved layers, assemble the four room states and perform the normal art/occlusion/runtime review. Until then these outputs are art candidates, not final game assets.

## 7. Current validation snapshot

The v0.3 mapping validates with `technicalPassed=true` and 0 technical errors; `passed=false` remains correct with 232 open measurement/verification items. All 8 simple route samples pass, which does not establish full reachability, art fit, occlusion or runtime behaviour. Mapping-workbench unit tests: 10/10 pass. The image batch is now **24/24**: P01–P10 plus the seven AI #1 files (P12/P13/P14/P17/P22/P23/P24) and seven AI #2 files (P11/P15/P16/P18/P19/P20/P21). AI #1's ZIP was size-checked and CRC-verified; AI #2 arrived as `shared/` and `states/` folders in the Drive intake, without a ZIP or top-level project wrapper. The seven expected AI #2 PNGs were copied byte-for-byte to exact manifest paths. Intake audit confirms 24/24 present, no missing registered files, and no empty expected paths; all 14 externally supplied cutouts have real transparent alpha. Contact-sheet review found isolated candidate silhouettes and no conspicuous readable text; P20 has a small orange hull marking that warrants review. Every external output remains an unapproved visual candidate, and hardware fidelity, dimensions and fit are still open. AI #2's Drive tree also contained four extra files at P12/P13/P14/P17 paths that are already populated by AI #1; they were not imported or used to overwrite those assets. AI #2 identifies the seven current Drive objects as its corrected set for green edge fringe. A fresh recursive check and download of all 11 listed IDs confirms that the seven official Drive files are byte-identical to the candidates at their exact output paths (MD5, SHA-256, size and dimensions match), so those reported bytes are already staged; no output file changed and the existing contact sheet remains in sync. The pixel audit finds no exact `(0,128,0)` RGB at nonzero alpha; that RGB remains only under alpha-zero pixels and could still bleed if resampled. No separate pre-correction baseline was retained, so equality verifies the current source/candidate state but not a before/after pixel delta. The four extra files at AI #1's already-populated P12/P13/P14/P17 paths match their previously recorded staged hashes and remain unimported; those alternates have hard binary alpha (0/255). Keep the seven official candidates soft-alpha; if an extra alternate is selected later, soften it separately rather than overwriting or hardening an AI #1 candidate. The original image-generator attempt reached its turn cap; the P12 reference-path error was later resolved by the external ZIP. Contact sheets: `BEACON9_OPERATOR_ROOM_ART_BULK_V01/BATCH_A_PROGRESS_CONTACT_SHEET.png` (first batch) and `BEACON9_OPERATOR_ROOM_ART_BULK_V01/EXTERNAL_INTAKE_CONTACT_SHEET.png` (AI #2 import). The first eight requested cutouts P03–P10 remain alpha-QC failures; P03/P05 have a checkerboard baked into the image and P04/P06–P10 are opaque, so they are not production layers. The review board script is `tools/operator-room-art/build_review_board.py` (requires ImageMagick `convert`) and regenerates the two v0.3 PNG review files from the mapping JSON and selected concept image. `tools/operator-room-art/audit_candidate_intake.py` is a read-only intake check for new files, dimensions, alpha status and hashes, and can build a contact sheet with `--contact-sheet`; `tools/operator-room-art/validate_art_pack.py` verifies prompt coverage, generated-file ledger, mapping/reference hashes and durable style inputs.
