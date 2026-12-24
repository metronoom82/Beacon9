# BEACON 9 — Operator Room
## Copy-ready image prompts for the later bulk batch v0.1

**Do not run as a single collage request.** Each prompt below makes one standalone image for one output file. The shared preamble is prepended to each prompt. Pass these image files as references on every appropriate call:

- `BEACON9_OPERATOR_ROOM_ART_REFS/N03_720.png` and `S04_720.png` — primary rendering style only.
- `BEACON9_OPERATOR_ROOM_ART_REFS/T02_ENKEL_720.png` — supplementary approved rendering style only; do not copy its room or character.
- `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png` — Operator Room setting/composition only; not exact geometry or hardware.

Do **not** pass the old terrestrial `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` as an art/style reference.

## Shared preamble

> Create exactly one standalone BEACON 9 Operator Room art asset described below. Use N03/S04 as the primary references and T02 only as supplementary reference for the already approved rendering style: hand-painted pixel art in the spirit of a 1990s sci-fi adventure, tactile worn steel, muted blue-gray and aged ivory/beige, restrained mustard accents, cool ceiling fluorescent light, modest warm task light, localized subdued green CRT phosphor, coherent ¾ perspective, contact shadows, deliberate pixel clusters and controlled dithering. Use the selected V03 image only for the space-station setting, large pressure-window direction and broad room composition; do not copy exact geometry, props or device models from any reference. Keep perspective/material wear consistent. No photorealism, glossy 3D, neon, vector/blockout finish, Earth, mountain horizon, airport/control tower, glass atrium, character/player, or any **unmapped extra physical screen** beyond the one primary computer monitor plus three confirmed fixed function displays. For an isolated asset, show only the screen/device named in that prompt. No extra control bank, clutter, gibberish text, invented label, logo, watermark, collage, grid or contact sheet. The window's default background stays mostly empty outer space; do not bake a docking ship into any empty-space base. No new game mechanic, mission clue or interaction is being designed.

For cutouts, request a clean transparent PNG. If the generated file has no real alpha or a contaminated edge, treat it as a candidate and mask it manually; do not claim it is ready to composite.

## Shared environment — Batch A

### P01 — `shared/room_architecture_bg.png`

> One 4:3 background plate of the Operator Room's station architecture only: ceiling, rear bulkhead, side walls and floor in a coherent ¾ view. Include a very large reinforced viewport opening behind the future console position, integrated into a pressure-rated hull. Leave the opening as a simple near-black/neutral cutout placeholder: no stars, planet, ship, frame, mullions, console, chair, monitor, computer, control, plant or loose prop. Keep a clear open foreground access route. Make the architecture detailed but quiet, with restrained wear and no readable labels. This is an opaque base layer, not a finished room composite.

### P02 — `shared/window_space_base.png`

> One very wide panoramic space-only background intended to be cropped behind a station viewport. Deep near-black/navy outer space, mostly empty, with a small number of very distant pin-point stars and at most a faint blue-gray haze. No planet, horizon, nebula cloud, ship, station structure, frame, mullion, text, light trail or foreground object. Static ambient base; low contrast so screens and room art remain dominant.

### P03 — `shared/window_pressure_frame.png`

> One isolated transparent foreground asset: a broad, heavy pressure-rated multi-pane station viewport frame integrated visually with a worn steel bulkhead. Spacecraft construction: thick perimeter structure, seals, restrained fasteners and a few substantial mullions. No glass glare that obscures the view; no scenery behind it; no desk, screens or props. Use the selected concept only to understand the broad station-window feel. Exact mullion count, aperture contour and dimensions are still open, so this is a visual candidate, not a traced mask.

### P04 — `shared/console_shell.png`

> One isolated transparent ¾-view three-sided U-shaped operator console shell for a single room: continuous desk top and front panels, open central foreground access, left and right returns, with the right service panel visibly part of this same console. Keep the work surface mostly clear. Do not include monitor housings, computer cases, controls, lamp, chair, plants, readable labels, cables in specific ports or extra panels. Aged ivory/beige and worn blue-gray steel, grounded contact shadows. Candidate shell only; exact outline/occlusion is not approved.

### P05 — `shared/operator_chair.png`

> One isolated transparent operator chair, rear-facing toward the console and seen in the same coherent ¾ room perspective. Compact utilitarian station chair, worn blue-gray upholstery/metal, believable floor contact, modest silhouette. No person, no logos, no unrelated desk or scenery. Do not exaggerate height or footprint; scale is a candidate only.

### P06 — `shared/control_rail.png`

> One isolated transparent compact physical control rail for the existing proposed Operator Room functions only: a route selector knob, a modest route-adjustment control, a clearly distinguishable connect/confirm button and disconnect/abort button, plus a few restrained status lamps. No keyboard, joystick, touchscreen, extra controls, readable labels, symbols claiming new functions, cables or monitor. Worn beige/blue-gray hardware with small green/amber indicators. The art is a candidate and does not approve gameplay action IDs or control placement.

### P07 — `shared/task_lamp.png`

> One isolated transparent utilitarian task lamp matching the BEACON 9 painted-pixel-art materials. A small warm amber work light, restrained brightness, believable metal construction, compact silhouette and contact shadow. No desk, plant, personal object, logo or text.

### P08 — `shared/personal_storage.png`

> One isolated transparent modest integrated personal-storage unit for the side of the operator console: one simple compact drawer or cubby in worn steel/aged beige. Keep it functional and quiet; no loose items, plant, character, screen, readable label or new gameplay object. Candidate art only; use no exact dimensions.

## Monitor housings — Batch B

All prompts in this section create **blank display housings** only. Leave the glass dark/neutral; the actual UI is a separate manually authored vector layer so generated text cannot invent mechanics.

### P09 — `shared/monitor_life_support_bezel.png`

> One isolated transparent small life-support monitor housing/bezel, visually distinct and readable as a fixed room display. Blank dark glass, no icons, text, numbers, controls, stand design that blocks the screen, logo or surrounding console. Worn beige/blue-gray body with restrained green-glass tint. Candidate silhouette only.

### P10 — `shared/monitor_route_bezel.png`

> One isolated transparent compact route-display monitor housing/bezel. Blank dark glass only; no route graphic, text, numbers, logo or console. Match the selected room's restrained BEACON 9 materials and coherent ¾ angle. Candidate silhouette only.

### P11 — `shared/monitor_comms_bezel.png`

> One isolated transparent compact communications-display housing/bezel. Blank dark glass only; no messages, names, text, waveform, numbers or logo. Restrained worn beige/blue-gray equipment, consistent with the other Operator Room housings. Candidate silhouette only.

## State equipment — Batch C

These are **model candidates**, not verified product drawings. Do not invent precise connector positions, logos, labels or measurements. A faithful final likeness is blocked until source photographs/dimensions are checked.

### P12 — `states/ibm5170/computer_unit_candidate.png`

> One isolated transparent ¾-view candidate for a complete early IBM PC/AT 5170 desktop computer enclosure, separate from its monitor. Aged beige/ivory computer case, restrained period-correct front panel, simple ventilation and unobtrusive front I/O. No monitor, keyboard, readable model number, brand logo, unsupported ports, open internals or speculative hardware. This is illustrative model-candidate art only; do not claim exact 5170 dimensions or rear-I/O fidelity.

### P13 — `states/ibm5170/monitor_5151_candidate.png`

> One isolated transparent candidate for an IBM 5151 monochrome CRT monitor in a restrained ¾ view. A plausible heavy period CRT silhouette with blank dark monochrome glass; no green UI, no Hercules adapter shown as a screen, no keyboard, readable logo/text or invented ports. Exact exterior contour and dimensions are unverified; candidate art only.

### P14 — `states/hp_z800/computer_unit_candidate.png`

> One isolated transparent ¾-view candidate for an HP Z800 workstation tower, dark industrial case, grounded at the base, front vents and blank drive/I/O areas only. No monitor, logo, readable label, invented connector array or exposed internals. This is an illustrative candidate, not a verified model trace or size reference.

### P15 — `states/hp_z800/monitor_zr22w_candidate.png`

> One isolated transparent candidate for the proposed HP ZR22w monitor: modest thin desktop display, neutral dark blank screen, restrained stand, coherent ¾ view. No HP logo, text, UI, desk or invented ports. Candidate only; model choice and mounting fit remain open.

### P16 — `states/hp_z800/monitor_lp2475w_alternative.png`

> One isolated transparent candidate for the alternative HP LP2475w monitor: a distinct but restrained desktop-display silhouette with a blank neutral screen and stand, coherent ¾ view. No logo, text, UI, desk or invented ports. Keep this separate from the ZR22w candidate; do not present both as simultaneously installed. Candidate only; no final choice implied.

### P17 — `states/winbot/computer_unit_candidate.png`

> One isolated transparent candidate for the InWin WINBOT spherical computer enclosure. Keep the unit clearly spherical and self-contained in a stable stand, using restrained metal/glass detailing and a plausible floor/contact shadow. No screen, monitor, logos, readable label, invented internal parts or dramatic neon glow. The actual model details and fit are unverified; candidate art only.

### P18 — `states/winbot/monitor_aw3423dw_candidate.png`

> One isolated transparent candidate for the previously proposed AW3423DW normal WINBOT display: a restrained curved monitor on a simple stand, blank dark glass, coherent ¾ view. No logo, readable text, UI, desk or invented ports. This is only one candidate pending timeframe/fit review; do not mark it selected.

### P19 — `states/winbot_aw3225qf/monitor_aw3225qf_optional_candidate.png`

> One isolated transparent candidate for the optional white Alienware AW3225QF monitor state: clean white curved display and stand, blank dark screen, small deliberate blank logo zone reserved for later exact vector art. No AI-rendered logo, readable label, UI, desktop, cables or surrounding scene. It belongs only to the optional Nexuz-only Easter-egg variant, never the normal upgrade path. Candidate art; placement and mount remain unapproved.

## Viewport event — Batch D

### P20 — `shared/window_docking_ship_sprite_candidate.png`

> One isolated transparent sprite of a small distant docking craft, viewed in a simple side/¾ silhouette that will remain legible behind the station window mullions. Compact utilitarian spacecraft, muted blue-gray hull and tiny restrained navigation lights, no bright engine trail, no text/logo, no planet, no docking bay, no window frame and no environment. The craft is a separate ambient visual candidate; size, route, orientation, timing and animation are not decided. Do not create multiple frames or a sprite sheet.

## Close-up / inspection candidates — Batch E

These are candidate alternate 2D views of existing mapped objects, not new objects or repair interactions. The v0.3 JSON has no close-up camera mappings yet, so these prompts do not imply an approved camera, zoom, gameplay view or runtime interaction. Use the reviewed P04/P12/P14/P17 output as an additional image reference for the corresponding subject. For hardware, also add reliable model photos before claiming fidelity.

### P21 — `shared/console_service_inspection_candidate.png`

> One standalone 2D inspection-view art candidate of the service side/rear of the same U-shaped Operator Room console from P04, shown as an alternate view of one object, not a second console. Keep the style/materials and plausible panel continuity consistent with the reviewed console shell. Leave connector areas as simple unlabelled blank service panels unless a verified source reference is supplied. No invented sockets, cables, text, labels, controls or new interactions. Transparent outside the silhouette; geometry and camera are still open.

### P22 — `states/ibm5170/computer_unit_inspection_candidate.png`

> One standalone alternate 2D service/rear view of the same IBM PC/AT 5170 candidate unit from P12, isolated on transparency. Use the P12 output as an additional subject reference. Maintain the case identity and scale as a candidate; do not invent rear ports, labels, internals or exact connector layout. No cutaway, repair parts or readable text. Requires verified model references before final fidelity is claimed.

### P23 — `states/hp_z800/computer_unit_inspection_candidate.png`

> One standalone alternate 2D service/rear view of the same HP Z800 candidate tower from P14, isolated on transparency. Maintain the case identity and wear style; leave unverified rear connection areas visually simple and unlabelled. No invented ports, cables, internals, cutaway, repair parts or logos. Candidate only; verified references and mounting review remain required.

### P24 — `states/winbot/computer_unit_inspection_candidate.png`

> One standalone alternate 2D service/rear view of the same spherical InWin WINBOT candidate from P17, isolated on transparency. Use the P17 output as an additional subject reference. Preserve the spherical shell and stand silhouette; show only restrained external service access and do not invent ports, internal parts, labels, cutaways or repair interactions. Candidate only; exact model geometry and service path remain open.

## Supplemental front-view follow-up — outside P01–P24

These three images were added after the original prompt batch at the user's request. They are registered under `supplementalCandidates` in the manifest, not as new Pxx prompt outputs. The main room scene now stays on each computer's front candidate; the existing ¾ and service/rear computer art is available only in the separate inspection panel/dialog. Clicking the computer hotspot opens that dialog. The room shell/composition remains three-quarter, and all device bounds are provisional. For the in-scene IBM computer front view only, CSS crops away the source image's visible top plane while preserving the supplemental image file. P13 remains the angled ¾-view IBM 5151 CRT candidate in the review thumbnail; the main scene uses a front-facing CSS proxy in the v0.3 relative center-screen zone, with local HGC/MONO mock content. Hercules is the graphics adapter, not a separate monitor, and no live signal is connected. The v0.3 map is unmeasured, so the proxy's final size/model fit remain open. Existing three-quarter and service/rear image files were not modified.

- `states/ibm5170/computer_unit_front_candidate.png` — IBM PC/AT 5170 front-view candidate.
- `states/hp_z800/computer_unit_front_candidate.png` — HP Z800 front-view candidate.
- `states/winbot/computer_unit_front_candidate.png` — WINBOT front-view candidate, shared by the standard and optional AW3225QF states.

The generated front candidates arrived with opaque white backgrounds. A near-white, edge-seeded flood-fill was used to make the background transparent. This cutout step is not final alpha approval: edge/halo quality, model fidelity, dimensions, fit and inspection framing remain open. Treat these as illustrative candidates only; do not change the original 24-prompt generation count or promote the images to production art.

## Non-image-generation outputs — Batch F

These use the approved game UI and manually reviewed geometry; do not ask the image model to invent them.

- `ui/life_support_face.png` — vector-render the existing air/energy/life-support information only.
- `ui/route_face.png` — vector-render only existing route comparison/status elements; no new routing rules.
- `ui/primary_connection_face.png` — vector-render current endpoints, connection status and proposed route using existing game concepts only.
- `ui/comms_face.png` — vector-render the existing communication/receipt/trace status only; no new communication action.
- `masks/window_aperture_and_mullions.png` — derive from measured/approved frame geometry so the docking sprite is clipped behind mullions. Not an AI asset.
- `masks/console_occlusion.png`, `masks/chair_occlusion.png`, per-state device occlusion — trace from final generated art and reviewed layout; not AI assets.
- `assembled/MCR-IBM5170.png`, `assembled/MCR-HPZ800.png`, `assembled/MCR-WINBOT.png`, `assembled/MCR-WINBOT-AW3225QF.png` — composite the approved shared room with state-specific candidate equipment. These are derived review renders, not independent AI scene generations.

When the user authorizes the actual bulk-generation batch, call the image tool once per prompt/output file and pass the four persistent style/setting references listed above, keeping each reference's role explicit. For P21–P24, also pass the corresponding reviewed P04/P12/P14/P17 subject candidate and any verified model reference. Start with shared environment candidates, then state hardware candidates, the ship sprite and inspection-view candidates. Keep all outputs separate and retain each source for review.
