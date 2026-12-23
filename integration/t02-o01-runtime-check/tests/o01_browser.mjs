import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.AWS_EXECUTION_ENV ??= 'AWS_Lambda_nodejs22.x';
const testDir = dirname(fileURLToPath(import.meta.url));
const copyRoot = resolve(testDir, '..');
const { default: sparticuz } = await import(pathToFileURL(join(copyRoot, '.cache/browser-test/node_modules/@sparticuz/chromium/build/index.js')));
const { chromium: playwright } = await import(pathToFileURL(join(copyRoot, '.cache/browser-test/node_modules/playwright-core/index.mjs')));
const baseUrl = process.env.O01_TEST_URL || 'http://127.0.0.1:8098/';
const rows = [];
const pageErrors = [];
let browser;
let page;
function check(name, condition, detail = null) {
  rows.push({ name, passed: Boolean(condition), detail });
  if (!condition) throw new Error(`${name}: ${JSON.stringify(detail)}`);
}
async function state() {
  return page.evaluate(() => window.beacon9_2d_state || null);
}
async function waitState(predicate, timeout = 12000, argument = null) {
  await page.waitForFunction(predicate, argument, { timeout, polling: 80 });
  return state();
}
async function waitMode(mode, timeout = 12000) {
  return waitState((wanted) => window.beacon9_2d_state?.mode === wanted, timeout, mode);
}
async function waitRoom(room, timeout = 12000) {
  return waitState((wanted) => window.beacon9_2d_state?.room_id === wanted, timeout, room);
}
async function clickButton(label, timeout = 8000) {
  await page.waitForFunction((wanted) => window.beacon9_2d_state?.ui_buttons?.some((item) => item.text === wanted && !item.disabled), label, { timeout, polling: 80 });
  const current = await state();
  const button = current.ui_buttons.find((item) => item.text === label && !item.disabled);
  const canvas = await page.locator('canvas').boundingBox();
  if (!canvas) throw new Error('Godot canvas not present');
  await page.mouse.click(canvas.x + (button.rect[0] + button.rect[2] / 2) * canvas.width / 720,
    canvas.y + (button.rect[1] + button.rect[3] / 2) * canvas.height / 540);
  await page.waitForTimeout(180);
  return state();
}
async function key(keyName) {
  await page.keyboard.press(keyName);
  await page.waitForTimeout(180);
  return state();
}
async function moveUntil(keyName, predicate, target, label, timeout = 9000) {
  const before = await state();
  await page.keyboard.down(keyName);
  try {
    await page.waitForFunction(predicate, target, { timeout, polling: 60 });
  } finally {
    await page.keyboard.up(keyName);
  }
  await page.waitForTimeout(20);
  const current = await state();
  check(`walk_${label}`, current?.room_id === 'O-01' && current.pos.some((value, index) => value !== before.pos[index]), { before: before?.pos, after: current?.pos });
  return current;
}
async function moveX(target, label) {
  const current = await state();
  if (current.pos[0] > target + 2) return moveUntil('a', (x) => (window.beacon9_2d_state?.pos?.[0] ?? Infinity) <= x + 2, target, label);
  if (current.pos[0] < target - 2) return moveUntil('d', (x) => (window.beacon9_2d_state?.pos?.[0] ?? -Infinity) >= x - 2, target, label);
  return current;
}
async function moveY(target, label) {
  const current = await state();
  if (current.pos[1] > target + 2) return moveUntil('w', (y) => (window.beacon9_2d_state?.pos?.[1] ?? Infinity) <= y + 2, target, label);
  if (current.pos[1] < target - 2) return moveUntil('s', (y) => (window.beacon9_2d_state?.pos?.[1] ?? -Infinity) >= y - 2, target, label);
  return current;
}
async function moveTo(x, y, label) {
  await moveX(x, `${label}_x`);
  return moveY(y, `${label}_y`);
}
async function interact(kind) {
  let current = await state();
  const panelMode = { 'computer-bay': 'o01-computer', 'route-screen': 'o01-routes' }[kind] || `o01-${kind}`;
  for (let attempt = 0; attempt < 2 && current.o01_nearest_interaction !== kind; attempt++) {
    const interaction = current.o01_interactions.find((item) => item.interaction === kind);
    if (!interaction) throw new Error(`No candidate interaction telemetry for ${kind}`);
    const dx = interaction.approach[0] - current.pos[0];
    const dy = interaction.approach[1] - current.pos[1];
    const keys = [];
    if (Math.abs(dx) > 2) keys.push(dx < 0 ? 'a' : 'd');
    if (Math.abs(dy) > 2) keys.push(dy < 0 ? 'w' : 's');
    if (!keys.length) break;
    for (const keyName of keys) await page.keyboard.down(keyName);
    try {
      await page.waitForFunction((wanted) => window.beacon9_2d_state?.o01_nearest_interaction === wanted, kind, { timeout: 5000, polling: 60 });
    } finally {
      for (const keyName of keys.reverse()) await page.keyboard.up(keyName);
    }
    await page.waitForFunction(() => window.beacon9_2d_state?.moving === false, null, { timeout: 5000, polling: 60 });
    current = await state();
  }
  current = await state();
  check(`near_${kind}_is_selected`, current.o01_nearest_interaction === kind, { pos: current.pos, nearest: current.o01_nearest_interaction });
  await key('e');
  return waitState((wanted) => window.beacon9_2d_state?.mode === wanted, 8000, panelMode);
}
async function leavePanel() {
  await key('Escape');
  return waitMode('world');
}
function cleanModelProjection(value) {
  return JSON.stringify({ routes: value.routes, jobs: value.jobs, receipt_count: value.receipt_count, ledger: value.ledger, tokens: value.tokens });
}
let error = null;
try {
  const executablePath = await sparticuz.executablePath();
  browser = await playwright.launch({
    headless: true,
    executablePath,
    args: [...sparticuz.args, '--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1000, height: 800 },
  });
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' });
  page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (value) => pageErrors.push(String(value)));
  page.on('console', (message) => {
    if (message.type() === 'error' && /SCRIPT ERROR|ERROR:|Failed to|Uncaught/i.test(message.text())) pageErrors.push(message.text());
  });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await waitMode('menu', 90000);
  let current = await state();
  check('actual_Godot_WebGL_menu_loaded', current.room_id === 'T-02' && current.viewport[0] === 720 && current.viewport[1] === 540, current);
  check('QA_only_O01_entry_is_visible_in_menu', current.ui_buttons.some((item) => item.text === 'QA ONLY — DIRECT O-01 ROOM TEST'));
  await clickButton('QA ONLY — DIRECT O-01 ROOM TEST');
  await waitRoom('O-01');
  current = await waitMode('world');
  check('direct_QA_entry_not_a_player_route', current.o01_spawn_scope === 'QA_ONLY_NOT_A_PLAYER_ENTRY' && Object.keys(current.doors).length === 0 && current.o01_geometry_fit);
  check('QA_spawn_position_is_candidate_only', current.pos[0] === 360 && current.pos[1] === 515);
  await key('e');
  await key('F2');
  current = await state();
  check('remote_E_and_F2_do_not_open_O01_panel', current.mode === 'world');

  const modelBefore = cleanModelProjection(current);
  // Real keyboard navigation: walk north to the console edge, then across to IBM's stand point.
  await moveTo(440, 270, 'IBM_bay');
  await interact('computer-bay');
  current = await state();
  check('IBM_stand_is_geometry_fitted', current.o01_geometry_fit && current.o01_nearest_interaction === 'computer-bay', { pos: current.pos, nearest: current.o01_nearest_interaction });
  await clickButton('LOCAL POWER ON');
  current = await state();
  check('IBM_local_power_on', current.o01_state.computer_index === 0 && current.o01_state.powered && current.o01_active_computers === 1);
  await clickButton('RUN LOCAL SELF-TEST');
  check('IBM_local_self_test', (await state()).o01_state.diagnostic_passed);
  await clickButton('LOCAL POWER OFF');
  current = await state();
  check('IBM_power_down_clears_diagnostic', !current.o01_state.powered && !current.o01_state.diagnostic_passed);
  await clickButton('REPLACE WITH NEXT COMPUTER');
  current = await waitState(() => window.beacon9_2d_state?.o01_state?.computer_index === 1 && window.beacon9_2d_state?.mode === 'world');
  check('IBM_to_HP_one_step', current.o01_variant === 'MCR-HPZ800' && current.o01_state.display === 'standard');

  // Walk to the second equipment bay; replacement is still a local, powered-off-only action.
  await moveTo(550, 370, 'HP_bay');
  await interact('computer-bay');
  current = await state();
  check('HP_stand_is_geometry_fitted', current.o01_geometry_fit && current.o01_nearest_interaction === 'computer-bay', { pos: current.pos, nearest: current.o01_nearest_interaction });
  await clickButton('REPLACE WITH NEXT COMPUTER');
  current = await waitState(() => window.beacon9_2d_state?.o01_state?.computer_index === 2 && window.beacon9_2d_state?.mode === 'world');
  check('HP_to_WINBOT_one_step', current.o01_variant === 'MCR-WINBOT');

  // Optional monitor changes the same WINBOT, not the computer index or power.
  await key('e');
  await waitMode('o01-computer');
  await clickButton('USE AW3225QF DISPLAY');
  current = await state();
  check('AW3225QF_is_optional_WINBOT_display', current.o01_state.computer_index === 2 && current.o01_state.display === 'aw3225qf' && !current.o01_state.powered && current.o01_variant === 'MCR-WINBOT-AW3225QF');
  await clickButton('USE STANDARD DISPLAY');
  current = await state();
  check('standard_display_restored_without_new_unit', current.o01_state.computer_index === 2 && current.o01_state.display === 'standard');
  await clickButton('LOCAL POWER ON');
  await clickButton('RUN LOCAL SELF-TEST');
  current = await state();
  check('WINBOT_local_self_test_and_one_active_unit', current.o01_state.powered && current.o01_state.diagnostic_passed && current.o01_active_computers === 1);

  // Move to the monitors and rail using only WASD and E; all local actions remain in presentation state.
  await key('Escape');
  await waitMode('world');
  await moveTo(430, 270, 'primary_monitor');
  await interact('primary');
  check('primary_monitor_panel_opened_by_E', (await state()).mode === 'o01-primary');
  await leavePanel();
  await moveTo(140, 300, 'life_support');
  await interact('life-support');
  check('life_support_panel_opened_by_E', (await state()).mode === 'o01-life-support');
  await leavePanel();
  await moveTo(275, 270, 'route_screen');
  await interact('route-screen');
  await clickButton('LOCAL CONNECT');
  current = await state();
  check('route_screen_action_is_local_only', current.o01_demo.connected && cleanModelProjection(current) === modelBefore);
  await leavePanel();
  await moveTo(355, 280, 'control_rail');
  await interact('control-rail');
  await clickButton('NEXT PROPOSAL');
  await clickButton('ADJUST TRIM');
  await clickButton('ABORT LOCAL');
  current = await state();
  check('control_rail_is_local_proposal_only', current.o01_demo.proposal === 'B' && current.o01_demo.trim === 1 && !current.o01_demo.connected && cleanModelProjection(current) === modelBefore);
  await leavePanel();
  await moveTo(490, 270, 'comms');
  await interact('comms');
  await clickButton('ACKNOWLEDGE LOCALLY');
  await clickButton('DRAFT LOCAL CHECK-IN');
  current = await state();
  check('comms_receipt_is_local_and_not_sent', current.o01_demo.acknowledged && current.o01_demo.check_in.includes('NOT SENT') && cleanModelProjection(current) === modelBefore);

  const savedPosition = current.pos.slice();
  const savedComputer = JSON.parse(JSON.stringify(current.o01_state));
  await key('Escape');
  await waitMode('world');
  await key('Escape');
  await waitMode('menu');
  await clickButton('PROEF OPSLAAN');
  current = await waitState(() => window.beacon9_2d_state?.mode === 'menu' && window.beacon9_2d_state?.room_id === 'O-01', 10000);
  check('schema3_O01_save_reports_success', current.save_status.includes('opgeslagen'), current.save_status);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
  await waitMode('menu', 90000);
  current = await state();
  check('fresh_game_starts_in_existing_main_room', current.room_id === 'T-02');
  await clickButton('PROEF LADEN');
  current = await waitState(() => window.beacon9_2d_state?.room_id === 'O-01' && window.beacon9_2d_state?.restored === true && window.beacon9_2d_state?.mode === 'world', 20000);
  check('schema3_load_restores_O01_view_and_position', current.pos[0] === savedPosition[0] && current.pos[1] === savedPosition[1] && current.o01_state.computer_index === savedComputer.computer_index && current.o01_state.powered === savedComputer.powered && current.o01_state.diagnostic_passed === savedComputer.diagnostic_passed);
  check('schema3_load_restores_local_computer_and_global_model', current.o01_active_computers === 1 && current.routes && current.receipt_count === 0);
  check('load_keeps_QA_only_entry_boundary', current.o01_spawn_scope === 'QA_ONLY_NOT_A_PLAYER_ENTRY' && Object.keys(current.doors).length === 0);
  await key('Escape');
  await waitMode('menu');
  await clickButton('QA EXIT TO T-02 — NO PLAYER ROUTE');
  current = await waitState(() => window.beacon9_2d_state?.room_id === 'T-02' && window.beacon9_2d_state?.mode === 'world');
  check('QA_exit_is_direct_and_original_T02_active', current.pilot !== 'O-01 actual Godot 2D / isolated QA' && current.room_id === 'T-02');
  check('no_page_or_runtime_script_errors', pageErrors.length === 0, pageErrors);
  check('QA_return_reaches_original_T02_main_menu', current.mode === 'world' && current.room_id === 'T-02');
  await page.locator('canvas').screenshot({ path: join(copyRoot, 'build/o01-browser-final.png') });
  await context.close();
} catch (caught) {
  error = String(caught?.stack || caught);
  rows.push({ name: 'browser_run_completed', passed: false, detail: error });
  if (page) {
    try { await page.locator('canvas').screenshot({ path: join(copyRoot, 'build/o01-browser-error.png') }); } catch {}
  }
} finally {
  if (browser) await browser.close();
}
const failed = rows.filter((row) => !row.passed);
const report = {
  passed: !error && failed.length === 0,
  count: rows.length,
  passed_count: rows.length - failed.length,
  failed_count: failed.length,
  checks: rows,
  page_errors: pageErrors,
  base_url: baseUrl,
  browser: '@sparticuz/chromium with Playwright keyboard and mouse input, software WebGL',
  save_storage: 'fresh ephemeral browser context; no pre-existing user profile or production save base',
  scope: 'Godot Web runtime, real keyboard/mouse only; no teleport, direct state injection, grants, pathfinding, or door-route changes. Relative-unit QA spawn/reach, physical fit, art approval, and native performance remain NOT_APPROVED/NOT_EVALUATED.',
};
const reportPath = join(copyRoot, 'O01_WEB_RUNTIME_REPORT.json');
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`O01_BROWSER_REPORT ${JSON.stringify(report)}`);
if (!report.passed) process.exitCode = 1;
