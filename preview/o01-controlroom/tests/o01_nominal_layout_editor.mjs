// Real Chromium regression checks for the standalone, locally editable O-01 nominal layout study.
// Run `preview/o01-controlroom/serve.py --port 8137 --default-page o01-nominal-layout-concept-v0-1.html`
// (or set O01_LAYOUT_URL to the preview base URL), then:
//   node preview/o01-controlroom/tests/o01_nominal_layout_editor.mjs
import chromium, { inflate, setupLambdaEnvironment } from "../../../.cache/beacon9-browser/node_modules/@sparticuz/chromium/build/index.js";
import puppeteer from "../../../.cache/beacon9-browser/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const gameRoot = path.resolve(here, "..");
const baseURL = process.env.O01_LAYOUT_URL || "http://127.0.0.1:8137/";
const pageURL = new URL("o01-nominal-layout-concept-v0-1.html", baseURL).href;
const reportPath = path.join(gameRoot, "validation/o01-layout-editor-report.json");
const expectedSourceHash = "60f6d7e14156bafe700037d54de9fe3c53dbe4ff63bfce9bea529384215c92aa";

if (!fs.existsSync("/tmp/al2023/lib")) {
  await inflate(fileURLToPath(new URL("../../../.cache/beacon9-browser/node_modules/@sparticuz/chromium/bin/al2023.tar.br", import.meta.url)));
}
setupLambdaEnvironment("/tmp/al2023/lib");

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const checks = [];
const consoleErrors = [];
const failedResponses = [];
const requests = [];
let exitCode = 0;
const check = (name, passed, details = {}) => {
  const result = { name, passed: Boolean(passed), details };
  checks.push(result);
  if (!passed) exitCode = 1;
  console.log(`${passed ? "PASS" : "FAIL"} ${name} ${JSON.stringify(details)}`);
};
const closeTo = (actual, expected, tolerance = 0.0002) => Math.abs(actual - expected) <= tolerance;
const setField = async (page, id, value) => page.$eval(`#${id}`, (node, next) => {
  node.value = String(next);
  node.dispatchEvent(new Event("change", { bubbles: true }));
}, value);
const getDocument = (page) => page.evaluate(() => window.O01LayoutConcept.getDocument());

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 1 });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => consoleErrors.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => consoleErrors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText || ""}`));
  page.on("request", (request) => requests.push(request.url()));
  page.on("response", (response) => {
    if (response.status() >= 400) failedResponses.push({ url: response.url(), status: response.status() });
  });

  const response = await page.goto(pageURL, { waitUntil: "networkidle0", timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.O01LayoutConcept?.getDocument), { timeout: 5000 });
  const initial = await getDocument(page);
  const desktop = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg");
    const boxInViewport = (element) => {
      const box = element.getBBox(), matrix = element.getScreenCTM();
      const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]].map(([x, y]) => {
        const point = svg.createSVGPoint(); point.x = x; point.y = y; return point.matrixTransform(matrix);
      });
      return { left: Math.min(...corners.map((point) => point.x)), right: Math.max(...corners.map((point) => point.x)), top: Math.min(...corners.map((point) => point.y)), bottom: Math.max(...corners.map((point) => point.y)) };
    };
    const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const keyboardBounds = boxInViewport(document.querySelector("#keyboardMarker"));
    const screenBounds = ["life", "route", "primary", "comms"].map((id) => boxInViewport(document.querySelector(`#screen-${id} rect`)));
    const consoleLabelBounds = boxInViewport(document.querySelector("#consoleLabel"));
    const keyboardLabelBounds = boxInViewport(document.querySelector("#keyboardLabel"));
    return {
      viewportWidth: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      status: document.querySelector("#layoutStatus")?.textContent || "",
      consoleXField: document.querySelector("#consoleX")?.value || "",
      consoleXMax: Number(document.querySelector("#consoleX")?.max),
      fitText: document.querySelector("#fitStatus")?.textContent || "",
      editableElements: ["consoleX", "consoleZ", "consoleWidth", "consoleDepth", "consoleReturnWidth", "consoleReturnDepth", "lifeX", "lifeZ", "lifeRotation", "commsX", "commsZ", "commsRotation"].every((id) => document.getElementById(id) instanceof HTMLInputElement),
      consolePath: document.querySelector("#consoleFootprint")?.getAttribute("d") || "",
      resizeHandleCount: document.querySelectorAll("#consoleResizeHandles [data-console-resize]").length,
      applyConsoleButton: document.getElementById("applyConsole") instanceof HTMLButtonElement,
      keyboardClear: screenBounds.every((box) => !overlaps(keyboardBounds, box)),
      consoleLabelClear: !overlaps(consoleLabelBounds, keyboardLabelBounds),
    };
  });
  check("standalone study loads with nominal source and explicit non-survey classification", response?.status() === 200 && initial.source.file === "plattegrond-v0.7.2.png" && initial.source.sha256 === expectedSourceHash && initial.source.classification === "nominal source raster, not site survey" && initial.nominal_room.physical_clear_dimensions_verified === false && desktop.status.includes("NIET GOEDGEKEURD"), {
    httpStatus: response?.status(), source: initial.source, nominalRoom: initial.nominal_room, status: desktop.status,
  });
  check("desktop layout fits viewport and exposes precise console, LIFE, and COMMS fields", desktop.viewportWidth === 1440 && desktop.documentWidth === 1440 && desktop.editableElements && desktop.resizeHandleCount === 5 && desktop.applyConsoleButton && Number(desktop.consoleXField) === initial.console.x_m && closeTo(Number(desktop.consoleXMax), initial.nominal_room.width_m - initial.console.width_m) && desktop.fitText.includes("geen fysieke fit-validatie"), {
    viewportWidth: desktop.viewportWidth, documentWidth: desktop.documentWidth, consoleXField: desktop.consoleXField, consoleXMax: desktop.consoleXMax, resizeHandleCount: desktop.resizeHandleCount, applyConsoleButton: desktop.applyConsoleButton, fitText: desktop.fitText,
  });
  check("user JSON LIFE/COMMS placements and 1.20 m console depths render in a square-cornered U", closeTo(initial.console.x_m, (initial.nominal_room.width_m - 4.1) / 2) && closeTo(initial.console.z_m, 4.8) && closeTo(initial.console.width_m, 4.1) && closeTo(initial.console.depth_m, 1.2) && initial.console.shape === "U" && initial.console.open_side.includes("operator") && closeTo(initial.console.return_arms.width_m, 0.8778) && closeTo(initial.console.return_arms.depth_m, 1.2) && desktop.consolePath === "M0 -120 H87.78 V0 H322.22 V-120 H410 V120 H0 Z" && initial.diagram_check.target_minimum_screen_edge_margin_m === 0.3 && initial.diagram_check.visual_margin_target_is_advisory === true && closeTo(initial.diagram_check.current_minimum_screen_symbol_gap_m, 0.11, 0.02) && initial.diagram_check.below_visual_margin_target.join(",") === "LIFE,COMMS" && initial.diagram_check.outside_console_footprint.length === 0 && initial.diagram_check.outside_nominal_room.length === 0 && desktop.keyboardClear && desktop.consoleLabelClear && closeTo(initial.screens.life.x_m, 1.1905) && closeTo(initial.screens.life.z_m, 4.378) && closeTo(initial.screens.life.rotation_in_plan_degrees, 90) && closeTo(initial.screens.route.x_m, 2.2) && closeTo(initial.screens.primary.x_m, 2.9) && closeTo(initial.screens.comms.x_m, 4.014) && closeTo(initial.screens.comms.z_m, 4.3609) && closeTo(initial.screens.comms.rotation_in_plan_degrees, -90) && initial.screens.life.meaning.includes("diagram marker only") && initial.screens.comms.meaning.includes("diagram marker only") && desktop.fitText.includes("markerposities blijven behouden") && initial.camera_yaw_degrees === null, {
    console: initial.console, consolePath: desktop.consolePath, diagramCheck: initial.diagram_check, fitText: desktop.fitText, keyboardClear: desktop.keyboardClear, consoleLabelClear: desktop.consoleLabelClear, life: initial.screens.life, route: initial.screens.route, primary: initial.screens.primary, comms: initial.screens.comms, cameraYaw: initial.camera_yaw_degrees,
  });

  const crossbarWidthDrag = await page.$eval('[data-console-resize="crossbarWidth"]', (handle) => {
    const svg = document.querySelector("#layoutSvg"), rect = handle.getBoundingClientRect();
    const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, scale = svg.getScreenCTM().a;
    return { start, end: { x: start.x + 20 * scale, y: start.y } };
  });
  const beforeWidthHandleDrag = await getDocument(page);
  await page.mouse.move(crossbarWidthDrag.start.x, crossbarWidthDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(crossbarWidthDrag.end.x, crossbarWidthDrag.end.y, { steps: 5 });
  await page.mouse.up();
  const afterWidthHandleDrag = await getDocument(page);
  const widthHandlePath = await page.$eval("#consoleFootprint", (node) => node.getAttribute("d"));
  check("visible crossbar handle resizes the U directly while retaining square corners", closeTo(afterWidthHandleDrag.console.width_m, beforeWidthHandleDrag.console.width_m + 0.2, 0.01) && widthHandlePath === "M0 -120 H87.78 V0 H342.22 V-120 H430 V120 H0 Z" && closeTo(afterWidthHandleDrag.screens.life.x_m, beforeWidthHandleDrag.screens.life.x_m) && (await page.$eval("#editStatus", (node) => node.textContent)).includes("breedte dwarsdeel aangepast"), {
    beforeWidth: beforeWidthHandleDrag.console.width_m, afterWidth: afterWidthHandleDrag.console.width_m, path: widthHandlePath, life: afterWidthHandleDrag.screens.life,
  });
  const crossbarDepthDrag = await page.$eval('[data-console-resize="crossbarDepth"]', (handle) => {
    const svg = document.querySelector("#layoutSvg"), rect = handle.getBoundingClientRect();
    const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, scale = svg.getScreenCTM().d;
    return { start, end: { x: start.x, y: start.y - 20 * scale } };
  });
  await page.mouse.move(crossbarDepthDrag.start.x, crossbarDepthDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(crossbarDepthDrag.end.x, crossbarDepthDrag.end.y, { steps: 5 });
  await page.mouse.up();
  const afterCrossbarDepthDrag = await getDocument(page);
  const crossbarDepthPath = await page.$eval("#consoleFootprint", (node) => node.getAttribute("d"));
  check("visible depth handle resizes the crossbar without introducing diagonal corners", closeTo(afterCrossbarDepthDrag.console.depth_m, 1.0, 0.01) && crossbarDepthPath === "M0 -120 H87.78 V0 H342.22 V-120 H430 V100 H0 Z", {
    depth: afterCrossbarDepthDrag.console.depth_m, path: crossbarDepthPath,
  });

  const returnDepthDrag = await page.$eval('[data-console-resize="returnDepth"]', (handle) => {
    const svg = document.querySelector("#layoutSvg"), rect = handle.getBoundingClientRect();
    const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, scale = svg.getScreenCTM().d;
    return { start, end: { x: start.x, y: start.y - 20 * scale } };
  });
  await page.mouse.move(returnDepthDrag.start.x, returnDepthDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(returnDepthDrag.end.x, returnDepthDrag.end.y, { steps: 5 });
  await page.mouse.up();
  const afterReturnDepthDrag = await getDocument(page);
  const returnDepthPath = await page.$eval("#consoleFootprint", (node) => node.getAttribute("d"));
  check("visible arm-reach handle lengthens both U returns toward the operator", closeTo(afterReturnDepthDrag.console.return_arms.depth_m, 1.4, 0.01) && returnDepthPath === "M0 -140 H87.78 V0 H342.22 V-140 H430 V100 H0 Z" && (await page.$eval("#editStatus", (node) => node.textContent)).includes("uitloop zijarmen aangepast"), {
    arms: afterReturnDepthDrag.console.return_arms, path: returnDepthPath,
  });
  const returnWidthDrag = await page.$eval('[data-console-resize="returnWidth"][data-side="left"]', (handle) => {
    const svg = document.querySelector("#layoutSvg"), rect = handle.getBoundingClientRect();
    const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, scale = svg.getScreenCTM().a;
    return { start, end: { x: start.x + 20 * scale, y: start.y } };
  });
  await page.mouse.move(returnWidthDrag.start.x, returnWidthDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(returnWidthDrag.end.x, returnWidthDrag.end.y, { steps: 5 });
  await page.mouse.up();
  const afterReturnWidthDrag = await getDocument(page);
  const returnWidthPath = await page.$eval("#consoleFootprint", (node) => node.getAttribute("d"));
  check("visible return-width handle widens the U arms symmetrically", closeTo(afterReturnWidthDrag.console.return_arms.width_m, 1.0778, 0.01) && returnWidthPath === "M0 -140 H107.78 V0 H322.22 V-140 H430 V100 H0 Z" && (await page.$eval("#editStatus", (node) => node.textContent)).includes("breedte linker zijarm aangepast"), {
    arms: afterReturnWidthDrag.console.return_arms, path: returnWidthPath,
  });
  await page.$eval('[data-console-resize="crossbarWidth"]', (node) => node.focus());
  const beforeKeyboardResize = await getDocument(page);
  await page.keyboard.press("ArrowRight");
  const afterKeyboardResize = await getDocument(page);
  check("resize handles support keyboard arrow adjustment", closeTo(afterKeyboardResize.console.width_m, beforeKeyboardResize.console.width_m + 0.01) && (await page.$eval("#editStatus", (node) => node.textContent)).includes("aangepast"), {
    beforeWidth: beforeKeyboardResize.console.width_m, afterWidth: afterKeyboardResize.console.width_m, status: await page.$eval("#editStatus", (node) => node.textContent),
  });
  await page.keyboard.press("ArrowLeft");

  await setField(page, "consoleWidth", 3.9);
  await setField(page, "consoleDepth", 1.2);
  await setField(page, "consoleReturnWidth", 0.7);
  await setField(page, "consoleReturnDepth", 0.8);
  let state = await getDocument(page);
  const resizedConsolePath = await page.$eval("#consoleFootprint", (node) => node.getAttribute("d"));
  check("console crossbar and U-return fields resize all three console segments", closeTo(state.console.width_m, 3.9) && closeTo(state.console.depth_m, 1.2) && closeTo(state.console.return_arms.width_m, 0.7) && closeTo(state.console.return_arms.depth_m, 0.8) && closeTo(state.console.outer_envelope.depth_m, 2.0) && resizedConsolePath === "M0 -80 H70 V0 H320 V-80 H390 V120 H0 Z", { console: state.console, path: resizedConsolePath });

  await page.$eval("#consoleReturnWidth", (node) => { node.value = "0.9"; });
  await page.click("#applyConsole");
  state = await getDocument(page);
  check("explicit apply button commits a typed console dimension and reports completion", closeTo(state.console.return_arms.width_m, 0.9) && (await page.$eval("#editStatus", (node) => node.textContent)).includes("toegepast"), { returnWidth: state.console.return_arms.width_m, status: await page.$eval("#editStatus", (node) => node.textContent) });
  await setField(page, "consoleReturnWidth", 0.7);
  state = await getDocument(page);

  const beforeConsoleMove = state;
  await setField(page, "consoleX", 0.6);
  await setField(page, "consoleZ", 4.7);
  state = await getDocument(page);
  const consoleMoveDx = state.console.x_m - beforeConsoleMove.console.x_m;
  const consoleMoveDz = state.console.z_m - beforeConsoleMove.console.z_m;
  check("console X/Z fields reposition the console and carry all four markers by the same offset", closeTo(state.console.x_m, 0.6) && closeTo(state.console.z_m, 4.7) && ["life", "route", "primary", "comms"].every((id) => closeTo(state.screens[id].x_m, beforeConsoleMove.screens[id].x_m + consoleMoveDx) && closeTo(state.screens[id].z_m, beforeConsoleMove.screens[id].z_m + consoleMoveDz)), {
    console: state.console, offsets: { x: consoleMoveDx, z: consoleMoveDz }, screens: state.screens,
  });

  const consoleDrag = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg"), c = window.O01LayoutConcept.getDocument().console;
    const toClient = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; };
    return {
      start: toClient(120 + (c.x_m + c.width_m / 2) * 100, 150 + (c.z_m + c.depth_m / 2) * 100),
      end: toClient(120 + (c.x_m + c.width_m / 2) * 100 + 20, 150 + (c.z_m + c.depth_m / 2) * 100 - 10),
    };
  });
  const beforeConsoleDrag = await getDocument(page);
  await page.mouse.move(consoleDrag.start.x, consoleDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(consoleDrag.end.x, consoleDrag.end.y, { steps: 5 });
  await page.mouse.up();
  state = await getDocument(page);
  check("console can be repositioned directly in the drawing while markers follow", closeTo(state.console.x_m, beforeConsoleDrag.console.x_m + 0.2, 0.01) && closeTo(state.console.z_m, beforeConsoleDrag.console.z_m - 0.1, 0.01) && closeTo(state.screens.life.x_m, beforeConsoleDrag.screens.life.x_m + 0.2, 0.01) && closeTo(state.screens.comms.z_m, beforeConsoleDrag.screens.comms.z_m - 0.1, 0.01), {
    before: beforeConsoleDrag.console, after: state.console, life: state.screens.life, comms: state.screens.comms,
  });

  await setField(page, "lifeX", 1.2345);
  await setField(page, "lifeZ", 5.6);
  await setField(page, "lifeRotation", 45.5);
  state = await getDocument(page);
  check("LIFE position and plan-plane rotation accept sub-centimetre fields", closeTo(state.screens.life.x_m, 1.2345) && closeTo(state.screens.life.z_m, 5.6) && closeTo(state.screens.life.rotation_in_plan_degrees, 45.5) && state.camera_yaw_degrees === null, {
    life: state.screens.life, cameraYaw: state.camera_yaw_degrees,
  });

  const lifeDrag = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg"), screen = window.O01LayoutConcept.getDocument().screens.life;
    const toClient = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; };
    return {
      start: toClient(120 + screen.x_m * 100, 150 + screen.z_m * 100),
      end: toClient(120 + (screen.x_m + 0.2) * 100, 150 + (screen.z_m + 0.1) * 100),
    };
  });
  await page.mouse.move(lifeDrag.start.x, lifeDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(lifeDrag.end.x, lifeDrag.end.y, { steps: 5 });
  await page.mouse.up();
  state = await getDocument(page);
  check("LIFE marker can also be dragged directly to a new plan position", closeTo(state.screens.life.x_m, 1.4345, 0.01) && closeTo(state.screens.life.z_m, 5.7, 0.01), { life: state.screens.life });

  await setField(page, "commsX", 3.2);
  await setField(page, "commsZ", 5.5);
  await setField(page, "commsRotation", 35);
  state = await getDocument(page);
  check("COMMS position and rotation fields control its plan marker", closeTo(state.screens.comms.x_m, 3.2) && closeTo(state.screens.comms.z_m, 5.5) && closeTo(state.screens.comms.rotation_in_plan_degrees, 35), { comms: state.screens.comms });

  const rotationDrag = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg"), screen = window.O01LayoutConcept.getDocument().screens.comms;
    const p = svg.createSVGPoint(); p.x = 120 + screen.x_m * 100; p.y = 150 + screen.z_m * 100;
    const center = p.matrixTransform(svg.getScreenCTM());
    const handle = document.querySelector("#screen-comms .rotation-handle").getBoundingClientRect();
    const toClient = (x, y) => { const point = svg.createSVGPoint(); point.x = x; point.y = y; const q = point.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; };
    return { start: { x: handle.left + handle.width / 2, y: handle.top + handle.height / 2 }, end: toClient(120 + screen.x_m * 100 + 32, 150 + screen.z_m * 100) , center: { x: center.x, y: center.y } };
  });
  await page.mouse.move(rotationDrag.start.x, rotationDrag.start.y);
  await page.mouse.down();
  await page.mouse.move(rotationDrag.end.x, rotationDrag.end.y, { steps: 5 });
  await page.mouse.up();
  state = await getDocument(page);
  check("COMMS rotation handle rotates the symbol in the plan plane, not camera yaw", closeTo(state.screens.comms.rotation_in_plan_degrees, 90, 1) && state.camera_yaw_degrees === null, {
    comms: state.screens.comms, cameraYaw: state.camera_yaw_degrees, handleCenter: rotationDrag.center,
  });

  await setField(page, "lifeX", -10);
  state = await getDocument(page);
  check("screen marker coordinates clamp to keep the entire symbol inside the nominal room contour", state.screens.life.x_m >= 0.25 && state.screens.life.z_m >= 0.125 && state.screens.life.x_m <= state.nominal_room.width_m - 0.25, {
    life: state.screens.life, minX: Number(await page.$eval("#lifeX", (node) => node.min)),
  });

  const exported = await page.evaluate(() => {
    document.querySelector("#exportLayout").click();
    const link = document.querySelector("#downloadJsonLink");
    return {
      filename: link.download,
      href: link.href,
      text: document.querySelector("#jsonExportText").value,
      visible: !document.querySelector("#jsonExportPanel").hidden,
      status: document.querySelector("#editStatus")?.textContent || "",
    };
  });
  const exportedJSON = JSON.parse(exported.text);
  check("JSON export exposes the current document in-page and provides a named download link", exported.filename === "o01-adjustable-nominal-layout.json" && (exported.href.startsWith("blob:") || exported.href.startsWith("data:")) && exported.visible && exported.status.includes("kopiëren") && exportedJSON.schema === "beacon9-o01-adjustable-nominal-layout/2" && exportedJSON.source.sha256 === expectedSourceHash && exportedJSON.console.shape === "U" && exportedJSON.console.open_side.includes("operator") && exportedJSON.console.width_m === 3.9 && exportedJSON.console.return_arms.width_m === 0.7 && exportedJSON.console.return_arms.depth_m === 0.8 && exportedJSON.screens.comms.rotation_in_plan_degrees === 90 && exportedJSON.coordinate_system.rotation_positive === "clockwise in displayed plan; not camera yaw" && exportedJSON.camera_yaw_degrees === null && exportedJSON.nominal_room.physical_clear_dimensions_verified === false, {
    filename: exported.filename, href: exported.href, visible: exported.visible, status: exported.status, source: exportedJSON.source, console: exportedJSON.console, comms: exportedJSON.screens.comms, cameraYaw: exportedJSON.camera_yaw_degrees,
  });
  const copiedExport = await page.evaluate(async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.__copiedLayoutJSON = text; } } });
    document.querySelector("#copyJson").click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return { text: window.__copiedLayoutJSON || "", status: document.querySelector("#editStatus")?.textContent || "" };
  });
  check("copy JSON control copies the visible export without requiring a file download", copiedExport.text === exported.text && copiedExport.status.includes("klembord gekopieerd"), { copiedCharacters: copiedExport.text.length, status: copiedExport.status });
  await page.click("#closeJson");
  check("export panel can be dismissed after copying or saving", await page.$eval("#jsonExportPanel", (node) => node.hidden === true), {});

  await page.click("#resetLayout");
  state = await getDocument(page);
  check("reset restores the user-provided LIFE/COMMS placements and revised 1.20 m console depths", closeTo(state.console.x_m, (state.nominal_room.width_m - 4.1) / 2) && closeTo(state.console.z_m, 4.8) && closeTo(state.console.width_m, 4.1) && closeTo(state.console.depth_m, 1.2) && closeTo(state.console.return_arms.width_m, 0.8778) && closeTo(state.console.return_arms.depth_m, 1.2) && state.console.shape === "U" && closeTo(state.screens.life.x_m, 1.1905) && closeTo(state.screens.life.z_m, 4.378) && closeTo(state.screens.life.rotation_in_plan_degrees, 90) && closeTo(state.screens.route.x_m, 2.2) && closeTo(state.screens.primary.x_m, 2.9) && closeTo(state.screens.comms.x_m, 4.014) && closeTo(state.screens.comms.z_m, 4.3609) && closeTo(state.screens.comms.rotation_in_plan_degrees, -90) && closeTo(state.diagram_check.current_minimum_screen_symbol_gap_m, 0.11, 0.02) && state.diagram_check.visual_margin_target_is_advisory === true && state.diagram_check.below_visual_margin_target.join(",") === "LIFE,COMMS" && state.diagram_check.outside_console_footprint.length === 0 && state.source.sha256 === expectedSourceHash, {
    console: state.console, diagramCheck: state.diagram_check, life: state.screens.life, route: state.screens.route, primary: state.screens.primary, comms: state.screens.comms, source: state.source,
  });
  const resetExport = JSON.parse(await page.$eval("#exportLayout", (button) => {
    button.click();
    return document.querySelector("#jsonExportText").value;
  }));
  check("default JSON export preserves the revised U dimensions and marker placements", resetExport.console.shape === "U" && closeTo(resetExport.console.x_m, (state.nominal_room.width_m - 4.1) / 2) && resetExport.console.z_m === 4.8 && resetExport.console.width_m === 4.1 && resetExport.console.depth_m === 1.2 && resetExport.console.return_arms.width_m === 0.8778 && resetExport.console.return_arms.depth_m === 1.2 && resetExport.screens.life.x_m === 1.1905 && resetExport.screens.life.z_m === 4.378 && resetExport.screens.life.rotation_in_plan_degrees === 90 && resetExport.screens.comms.x_m === 4.014 && resetExport.screens.comms.z_m === 4.3609 && resetExport.screens.comms.rotation_in_plan_degrees === -90 && resetExport.diagram_check.visual_margin_target_is_advisory === true && resetExport.camera_yaw_degrees === null, {
    console: resetExport.console, life: resetExport.screens.life, comms: resetExport.screens.comms, diagramCheck: resetExport.diagram_check,
  });
  await page.click("#closeJson");

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const mobile = await page.evaluate(() => ({
    viewportWidth: innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    drawingWidth: document.querySelector(".drawing-wrap")?.clientWidth || 0,
    drawingScrollWidth: document.querySelector(".drawing-wrap")?.scrollWidth || 0,
    controlsWidth: document.querySelector("#editControls")?.getBoundingClientRect().width || 0,
  }));
  check("mobile layout keeps horizontal overflow inside the drawing panel", mobile.viewportWidth === 390 && mobile.documentWidth === 390 && mobile.drawingScrollWidth > mobile.drawingWidth && mobile.controlsWidth <= 390, mobile);
  await setField(page, "commsX", 3.3333);
  state = await getDocument(page);
  check("mobile numeric fields remain usable at four-decimal plan precision", closeTo(state.screens.comms.x_m, 3.3333) && Number(await page.$eval("#commsX", (node) => node.value)) === state.screens.comms.x_m, { comms: state.screens.comms, fieldValue: await page.$eval("#commsX", (node) => node.value) });

  await page.evaluate(() => window.scrollTo(0, 250));
  const touchDrag = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg"), screen = window.O01LayoutConcept.getDocument().screens.comms;
    const toClient = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; };
    return {
      start: toClient(120 + screen.x_m * 100, 150 + screen.z_m * 100),
      end: toClient(120 + (screen.x_m + 0.12) * 100, 150 + screen.z_m * 100),
    };
  });
  const touch = await page.createCDPSession();
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: touchDrag.start.x, y: touchDrag.start.y, id: 1 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: touchDrag.end.x, y: touchDrag.end.y, id: 1 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touch.detach();
  state = await getDocument(page);
  check("mobile touch drag moves COMMS within the plan drawing", state.screens.comms.x_m > 3.42, { beforeX: 3.3333, after: state.screens.comms });

  const touchRotate = await page.evaluate(() => {
    const svg = document.querySelector("#layoutSvg"), screen = window.O01LayoutConcept.getDocument().screens.comms;
    const p = svg.createSVGPoint(); p.x = 120 + screen.x_m * 100; p.y = 150 + screen.z_m * 100;
    const center = p.matrixTransform(svg.getScreenCTM());
    const handle = document.querySelector("#screen-comms .rotation-handle").getBoundingClientRect();
    const target = svg.createSVGPoint(); target.x = 120 + screen.x_m * 100 + 32; target.y = 150 + screen.z_m * 100;
    const end = target.matrixTransform(svg.getScreenCTM());
    return { start: { x: handle.left + handle.width / 2, y: handle.top + handle.height / 2 }, end: { x: end.x, y: end.y }, center: { x: center.x, y: center.y } };
  });
  const touchRotateSession = await page.createCDPSession();
  await touchRotateSession.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: touchRotate.start.x, y: touchRotate.start.y, id: 2 }] });
  await touchRotateSession.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: touchRotate.end.x, y: touchRotate.end.y, id: 2 }] });
  await touchRotateSession.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touchRotateSession.detach();
  state = await getDocument(page);
  check("mobile rotation hit area supports touch rotation without camera-yaw semantics", closeTo(state.screens.comms.rotation_in_plan_degrees, 90, 1) && state.camera_yaw_degrees === null, { comms: state.screens.comms, cameraYaw: state.camera_yaw_degrees, center: touchRotate.center });

  const unexpectedOrigins = [...new Set(requests.map((url) => new URL(url).origin).filter((origin) => origin !== new URL(pageURL).origin))];
  check("editor stays local with no console errors or failed HTTP responses", consoleErrors.length === 0 && failedResponses.length === 0 && unexpectedOrigins.length === 0, {
    consoleErrors, failedResponses, unexpectedOrigins,
  });
} catch (error) {
  exitCode = 1;
  console.error(error?.stack || error);
} finally {
  await browser.close();
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${JSON.stringify({ pageURL, generatedAt: new Date().toISOString(), passed: checks.filter((item) => item.passed).length, total: checks.length, checks, consoleErrors, failedResponses }, null, 2)}\n`);
}

console.log(`\n${exitCode === 0 ? "PASS" : "FAIL"}: ${checks.filter((item) => item.passed).length}/${checks.length} editor checks; report ${reportPath}`);
process.exitCode = exitCode;
