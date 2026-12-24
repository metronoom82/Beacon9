# BEACON 9 Operator Room — external AI handoff prompts

**Delivery status:** AI #1's seven PNGs (P12/P13/P14/P17/P22/P23/P24) and AI #2's seven expected PNGs (P11/P15/P16/P18/P19/P20/P21) have been received, imported at their exact output paths and screened for real alpha. All remain unapproved candidates. Do not resend either prompt unless corrections or replacement generations are requested. The original 24-prompt inventory and exact expected paths remain in `BEACON9_OPERATOR_ROOM_ART_BULK_PROMPTS_V0_1.md` and `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`.

### AI #2 intake receipt

AI #2 delivered a nested folder tree in the [Google Drive intake folder](https://drive.google.com/drive/folders/1gaewB1-SUb93yjOX3RMVa-sAIni_aru4), with `shared/` and `states/` directly inside the folder (no ZIP and no `BEACON9_OPERATOR_ROOM_ART_BULK_V01/` wrapper). The seven expected PNGs were copied byte-for-byte into the exact manifest output paths. PNG decode and alpha checks passed; the intake contact sheet is `BEACON9_OPERATOR_ROOM_ART_BULK_V01/EXTERNAL_INTAKE_CONTACT_SHEET.png`. Source Drive file IDs, URLs, SHA-256 hashes and dimensions are recorded in the manifest.

The Drive drop also contained four extra files at already-populated AI #1 paths: `states/ibm5170/computer_unit_candidate.png`, `states/ibm5170/monitor_5151_candidate.png`, `states/hp_z800/computer_unit_candidate.png` and `states/winbot/computer_unit_candidate.png`. They were **not imported** into the candidate pack, so none of the AI #1 files were overwritten. These four extras were downloaded only for alpha audit; all have genuine alpha but only binary 0/255 edges. P20 has a small orange hull marking to review; every AI #2 asset remains candidate-only, with hardware fidelity, dimensions, fit, geometry and runtime open.

### AI #2 reported correction — current Drive bytes verified

AI #2 identifies the seven current Drive objects as its corrected set (green edge fringe removed) and maps four additional files to the already-populated P12/P13/P14/P17 paths. I re-listed the `shared/` and `states/` trees and downloaded all eleven file IDs. For P11/P15/P16/P18/P19/P20/P21, each downloaded Drive file is byte-identical to the candidate at its exact manifest output path: the listed/computed MD5, SHA-256, byte count and PNG dimensions match. The seven files are therefore already present at their official paths; **no candidate refresh or replacement was needed**. The contact sheet remains in sync because the candidate bytes did not change.

The pixel audit finds no exact `(0,128,0)` RGB at nonzero alpha. That RGB remains only under fully transparent pixels (alpha 0); hidden transparent RGB could still bleed if resampled. This verifies the current Drive/workspace state, but a separate pre-correction byte baseline was not retained, so it does not establish the correction's before/after pixel delta. Keep the seven official candidates soft-alpha; no alpha hardening or pixel edits were made.

The four P12/P13/P14/P17 Drive files match their previously recorded staged SHA-256 values and retain hard binary alpha (0/255 only). They remain separate under `google_drive/ai2_extras/`, were not imported, and did not overwrite any AI #1 candidate at the overlapping output paths. If selected as alternates later, soften them separately to match the seven soft-alpha assets.

## PROMPT 1 — IBM / workstation / WINBOT candidates and matching inspection views

```text
Create seven separate candidate PNG assets for the BEACON 9 Operator Room. This is a space-station interior art task, not a request to change game logic. Generate each listed asset as its own image, one generation per asset. Do NOT make a collage, contact sheet, sprite sheet, or one picture containing multiple objects. Do not regenerate P01–P10; those already exist.

PROJECT CONTEXT AND FIXED ART DIRECTION
- The location is inside an orbital habitat / space station. No Earth horizon, mountain horizon, airport/control-tower view, or glass atrium.
- Rendering style: hand-painted BEACON 9 pixel art in the spirit of a 1990s sci-fi adventure; tactile worn steel, muted blue-gray and aged ivory/beige, restrained mustard, deliberate pixel clusters, controlled dithering, coherent three-quarter perspective, contact shadows. Keep any cool/warm lighting restrained; no neon.
- Style-only reference files: `BEACON9_OPERATOR_ROOM_ART_REFS/N03_720.png`, `BEACON9_OPERATOR_ROOM_ART_REFS/S04_720.png`, and `BEACON9_OPERATOR_ROOM_ART_REFS/T02_ENKEL_720.png`. Use these for rendering style, not geometry or device models.
- Setting/composition-only reference: `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png`. It is not a measured layout or a hardware drawing. Do not copy exact sizes, bounds, mounting, collision, or room geometry from it.
- If these files cannot be opened from the project workspace, ask the user to attach them as image references. Keep the roles above explicit.
- These are unapproved visual candidates. Hardware reference photos and dimensions have not been verified, so do not claim exact product fidelity, invent measurements, logos, labels, ports, cables, internals, or connector layouts. Blank/simple unverified areas are preferred.
- No readable generated text, logo, watermark, UI, keyboard, extra screen, character, new gameplay, repair parts, or new interaction. All screen glass is blank/dark.
- Save one PNG per asset at the exact repository-relative path listed below, under project root `BEACON9_OPERATOR_ROOM_ART_BULK_V01/`. Create any missing subfolders. Do not rename files, overwrite existing assets, or save alternate versions in these paths. Do not resize to 720x540; native pixel scale is still open.
- Transparent cutout PNG is required. Do not fake alpha with a checkerboard. If your generator cannot provide real transparency, do not bake in a checkerboard; return the best isolated candidate and explicitly report that its alpha is not real/usable.
- If you cannot write directly into the project workspace, the preferred handoff is a Google Drive folder named `BEACON9_OPERATOR_ROOM_ART_BULK_EXTERNAL_INTAKE`. Upload one ZIP containing the complete `BEACON9_OPERATOR_ROOM_ART_BULK_V01/` root and its exact nested paths; use `BEACON9_OPERATOR_ROOM_ART_BULK_EXTERNAL_AI_1.zip` for Prompt 1 or `_AI_2.zip` for Prompt 2. Do not flatten files: some outputs share basenames in different state folders. Make the Drive folder/file accessible to the user and return its link plus a list of included paths. If using an authorized git-push route instead, add only the seven listed PNGs at their exact paths on the existing branch `arena/f5feeaeb-beacon9`; do not create/switch branches or edit the manifest/docs. If neither route is available, return the seven files with exact paths. Do not claim a repository save unless you actually had access to it.

Generate the base candidate images first. Then use each just-generated base image as an additional subject reference for its matching alternate inspection view (P12→P22, P14→P23, P17→P24). The alternate view is the same object, not a second object. If you cannot pass generated files back as references, state that limitation; keep the case identity consistent from the descriptions and do not claim an exact match.

ASSETS — exactly one output for each:

P12 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/ibm5170/computer_unit_candidate.png`
One isolated transparent 3/4-view candidate for a complete early IBM PC/AT 5170 desktop computer enclosure, separate from its monitor. Aged beige/ivory computer case, restrained period-correct front panel, simple ventilation, unobtrusive front I/O. No monitor, keyboard, readable model number, brand logo, unsupported ports, open internals, or speculative hardware. Illustrative candidate only; do not claim exact 5170 dimensions or rear-I/O fidelity.

P13 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/ibm5170/monitor_5151_candidate.png`
One isolated transparent candidate for an IBM 5151 monochrome CRT monitor in a restrained 3/4 view. Plausible heavy period CRT silhouette with blank dark monochrome glass. No green UI, no Hercules adapter shown as a screen, no keyboard, readable logo/text, or invented ports. Exterior contour and dimensions are unverified; candidate art only.

P14 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/hp_z800/computer_unit_candidate.png`
One isolated transparent 3/4-view candidate for an HP Z800 workstation tower, dark industrial case, grounded at the base, front vents and blank drive/I/O areas only. No monitor, logo, readable label, invented connector array, or exposed internals. Illustrative candidate, not a verified model trace or size reference.

P17 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/winbot/computer_unit_candidate.png`
One isolated transparent candidate for the InWin WINBOT spherical computer enclosure. Keep the unit clearly spherical and self-contained in a stable stand, with restrained metal/glass detailing and a plausible contact shadow. No screen, monitor, logos, readable label, invented internal parts, dramatic neon glow, or extra scene objects. Actual model details and fit are unverified; candidate art only.

P22 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/ibm5170/computer_unit_inspection_candidate.png`
One standalone alternate 2D service/rear view of the same IBM PC/AT 5170 candidate unit made for P12, isolated on transparency. Use the P12 output as a subject reference. Maintain its case identity and scale as a candidate; do not invent rear ports, labels, internals, or exact connector layout. No cutaway, repair parts, or readable text. Hardware fidelity remains unverified.

P23 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/hp_z800/computer_unit_inspection_candidate.png`
One standalone alternate 2D service/rear view of the same HP Z800 candidate tower made for P14, isolated on transparency. Use the P14 output as a subject reference. Maintain its case identity and wear style; leave unverified rear connection areas visually simple and unlabelled. No invented ports, cables, internals, cutaway, repair parts, or logos. Candidate only.

P24 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/winbot/computer_unit_inspection_candidate.png`
One standalone alternate 2D service/rear view of the same spherical InWin WINBOT candidate made for P17, isolated on transparency. Use the P17 output as a subject reference. Preserve the spherical shell and stand silhouette; show only restrained external service access. Do not invent ports, internal parts, labels, cutaways, or repair interactions. Exact model geometry and service path remain open.

FINAL CHECK
Return exactly seven separately named PNGs. List each saved path and say whether it has real transparent alpha. These are candidate art only—not approved production art, hardware verification, measured geometry, a gameplay interaction, or runtime implementation.
```

## PROMPT 2 — displays, docking-ship sprite, and console inspection candidate

```text
Create seven separate candidate PNG assets for the BEACON 9 Operator Room. This is a space-station interior art task, not a request to change game logic. Generate each listed asset as its own image, one generation per asset. Do NOT make a collage, contact sheet, sprite sheet, or one picture containing multiple objects. Do not regenerate P01–P10; those already exist.

PROJECT CONTEXT AND FIXED ART DIRECTION
- The location is inside an orbital habitat / space station. No Earth horizon, mountain horizon, airport/control-tower view, or glass atrium.
- Rendering style: hand-painted BEACON 9 pixel art in the spirit of a 1990s sci-fi adventure; tactile worn steel, muted blue-gray and aged ivory/beige, restrained mustard, deliberate pixel clusters, controlled dithering, coherent three-quarter perspective, contact shadows. Keep lighting restrained; no neon.
- Style-only reference files: `BEACON9_OPERATOR_ROOM_ART_REFS/N03_720.png`, `BEACON9_OPERATOR_ROOM_ART_REFS/S04_720.png`, and `BEACON9_OPERATOR_ROOM_ART_REFS/T02_ENKEL_720.png`. Use these for rendering style, not geometry or device models.
- Setting/composition-only reference: `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png`. It is not a measured layout or a hardware drawing. Do not copy exact sizes, bounds, mounting, collision, or room geometry from it.
- For P21 only, the existing rough subject candidate is `BEACON9_OPERATOR_ROOM_ART_BULK_V01/shared/console_shell.png`. It is unreviewed and has a room/floor background baked in. Use it only as a loose visual reference for the same U-shaped console's identity/materials; ignore its background and do not reproduce it. If it is unavailable, use the P21 description below.
- If these files cannot be opened from the project workspace, ask the user to attach them as image references. Keep the roles above explicit.
- These are unapproved visual candidates. Model choice, dimensions, framing, and fit remain open. Do not invent measurements, logos, labels, ports, UI, or connectors. No readable generated text, watermark, keyboard, character, extra controls, or new gameplay/interaction.
- Save one PNG per asset at the exact repository-relative path listed below, under project root `BEACON9_OPERATOR_ROOM_ART_BULK_V01/`. Create any missing subfolders. Do not rename files, overwrite existing assets, or save alternate versions in these paths. Do not resize to 720x540; native pixel scale is still open.
- Transparent cutout PNG is required. Do not fake alpha with a checkerboard. If your generator cannot provide real transparency, do not bake in a checkerboard; return the best isolated candidate and explicitly report that its alpha is not real/usable.
- If you cannot write directly into the project workspace, the preferred handoff is a Google Drive folder named `BEACON9_OPERATOR_ROOM_ART_BULK_EXTERNAL_INTAKE`. Upload one ZIP containing the complete `BEACON9_OPERATOR_ROOM_ART_BULK_V01/` root and its exact nested paths; use `BEACON9_OPERATOR_ROOM_ART_BULK_EXTERNAL_AI_1.zip` for Prompt 1 or `_AI_2.zip` for Prompt 2. Do not flatten files: some outputs share basenames in different state folders. Make the Drive folder/file accessible to the user and return its link plus a list of included paths. If using an authorized git-push route instead, add only the seven listed PNGs at their exact paths on the existing branch `arena/f5feeaeb-beacon9`; do not create/switch branches or edit the manifest/docs. If neither route is available, return the seven files with exact paths. Do not claim a repository save unless you actually had access to it.

ASSETS — exactly one output for each:

P11 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/shared/monitor_comms_bezel.png`
One isolated transparent compact communications-display housing/bezel. Blank dark glass only; no messages, names, text, waveform, numbers, or logo. Restrained worn beige/blue-gray equipment, consistent with the other Operator Room housings. Candidate silhouette only; the UI is a separate manually authored layer.

P15 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/hp_z800/monitor_zr22w_candidate.png`
One isolated transparent candidate for the proposed HP ZR22w monitor: modest thin desktop display, neutral dark blank screen, restrained stand, coherent 3/4 view. No HP logo, text, UI, desk, or invented ports. Candidate only; model choice and mounting fit remain open.

P16 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/hp_z800/monitor_lp2475w_alternative.png`
One isolated transparent candidate for the alternative HP LP2475w monitor: a distinct but restrained desktop-display silhouette with blank neutral screen and stand, coherent 3/4 view. No logo, text, UI, desk, or invented ports. Keep separate from the ZR22w candidate; do not present both as simultaneously installed. Candidate only; no final choice implied.

P18 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/winbot/monitor_aw3423dw_candidate.png`
One isolated transparent candidate for the previously proposed AW3423DW normal WINBOT display: restrained curved monitor on a simple stand, blank dark glass, coherent 3/4 view. No logo, readable text, UI, desk, or invented ports. This is only a candidate pending timeframe/fit review; do not mark it selected.

P19 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/states/winbot_aw3225qf/monitor_aw3225qf_optional_candidate.png`
One isolated transparent candidate for the optional white Alienware AW3225QF monitor state: clean white curved display and stand, blank dark screen, small deliberate blank logo zone reserved for later exact vector art. No AI-rendered logo, readable label, UI, desktop, cables, or surrounding scene. This belongs only to the optional Nexuz-only variant, never the normal upgrade path. Candidate art; placement and mount remain unapproved.

P20 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/shared/window_docking_ship_sprite_candidate.png`
One isolated transparent sprite of a small distant docking craft, viewed in a simple side/3/4 silhouette that remains legible behind station-window mullions. Compact utilitarian spacecraft, muted blue-gray hull and tiny restrained navigation lights. No bright engine trail, text/logo, planet, docking bay, window frame, environment, multiple frames, or sprite sheet. It is a separate ambient visual candidate; size, route, orientation, timing, and animation are undecided. Do not bake the ship into any space background.

P21 — save as `BEACON9_OPERATOR_ROOM_ART_BULK_V01/shared/console_service_inspection_candidate.png`
One standalone alternate 2D inspection-view art candidate of the service side/rear of the same U-shaped Operator Room console referenced by the existing P04 candidate, shown as an alternate view of one object, not a second console. Keep the style/materials and plausible panel continuity consistent. If the P04 reference is supplied, use it only for the rough object identity and ignore its baked-in room/background. Leave connector areas as simple unlabelled blank service panels unless a verified source is supplied. No invented sockets, cables, text, labels, controls, or new interactions. Transparent outside the silhouette; geometry and camera remain open.

FINAL CHECK
Return exactly seven separately named PNGs. List each saved path and say whether it has real transparent alpha. These are candidate art only—not approved production art, hardware verification, measured geometry, an approved camera, animation, gameplay, or runtime implementation.
```

## Import/validation note

The AI outputs may arrive through Google Drive or a push to the existing working branch. For Drive, use the folder/ZIP names specified above and preserve nested paths; do not flatten files with duplicate basenames. Once files are visible in the workspace at the exact project paths, first run this read-only intake audit from the project root. It reports any new/unregistered files, dimensions, format, alpha-channel status and hashes; with `--contact-sheet` it creates a labeled sheet of the new arrivals for visual review:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/operator-room-art/audit_candidate_intake.py --contact-sheet
```

After reviewing the new art, update the manifest progress ledger, then run the pack validator:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/operator-room-art/validate_art_pack.py
```

The intake audit and validator do **not** approve visual quality, hardware fidelity, geometry, or production readiness. Keep the 10 existing P01–P10 files; do not overwrite them.
