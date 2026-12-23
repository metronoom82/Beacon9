"""Approved T02 redesign: actual Godot keyboard/mouse only, readonly telemetry, no state injection."""
from pathlib import Path
import json,hashlib,os
from PIL import Image
from playwright.sync_api import sync_playwright
H=Path(__file__).resolve().parent;R=H.parent;O=H/'herstart_t02/nieuw_ontwerp';E=O/'runtime_bewijs';E.mkdir(exist_ok=True)
def run():
 checks=[];logs=[];error=None;last={}
 def check(name,ok,detail=None):
  checks.append({'name':name,'passed':bool(ok),'detail':detail})
  if not ok:raise AssertionError(name+': '+str(detail))
 with sync_playwright() as p:
  launch_args=['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
  if os.environ.get('BEACON9_CHROMIUM_ARGS'):
   launch_args.extend(arg for arg in json.loads(os.environ['BEACON9_CHROMIUM_ARGS']) if not arg.startswith('--headless='))
  launch_options={'headless':True,'args':list(dict.fromkeys(launch_args))}
  if os.environ.get('BEACON9_CHROMIUM_EXECUTABLE'):launch_options['executable_path']=os.environ['BEACON9_CHROMIUM_EXECUTABLE']
  b=p.chromium.launch(**launch_options);context=b.new_context(viewport={'width':1000,'height':800});page=context.new_page();page.on('console',lambda m:logs.append(m.text));page.on('pageerror',lambda e:logs.append('PAGEERROR '+str(e)))
  def st():return page.evaluate('window.beacon9_2d_state')
  def wait(expr,t=10000):page.wait_for_function('window.beacon9_2d_state && ('+expr+')',timeout=t)
  def click(x,y):q=page.locator('canvas').bounding_box();page.mouse.click(q['x']+x,q['y']+y)
  def move(key,expr,t=9000):
   page.keyboard.down(key)
   try:wait(expr,t)
   finally:page.keyboard.up(key)
   page.wait_for_timeout(170)
  def hold(key,ms):page.keyboard.down(key);page.wait_for_timeout(ms);page.keyboard.up(key);page.wait_for_timeout(180)
  def shot(name):page.locator('canvas').screenshot(path=str(E/(name+'.png')),timeout=5000)
  def back():page.keyboard.press('Escape');wait("window.beacon9_2d_state.mode==='world'")
  try:
   page.goto('http://127.0.0.1:8098/?art=approved-r3',wait_until='domcontentloaded');wait("window.beacon9_2d_state.mode==='menu'",30000);click(360,243);wait("window.beacon9_2d_state.mode==='world'");initial=st();shot('01_nieuw_ontwerp')
   check('actual_Godot_native720_source36frames',initial['viewport']==[720,540] and initial['source_frames']==36 and initial['room_id']=='T-02')
   check('new_spawn_from_functional_plan',abs(initial['pos'][0]-350)<.01 and abs(initial['pos'][1]-494)<.01)
   page.keyboard.press('F2');page.wait_for_timeout(200);check('no_remote_terminal_from_spawn',st()['mode']=='world')
   move('a','window.beacon9_2d_state.pos[0]<248');move('w','window.beacon9_2d_state.pos[1]<454');shot('02_terminal_standplek');page.keyboard.press('F2');wait("window.beacon9_2d_state.mode==='terminal'");page.keyboard.type('status',delay=25);page.keyboard.press('Enter');page.wait_for_timeout(200);check('left_terminal_calls_existing_technique_context',any('T02_2D_COMMAND / status' in x for x in logs) and st()['model_context']=='technique')
   click(193,481);wait('window.beacon9_2d_state.local_screen_power===false');back();shot('03_lokaal_scherm_uit')
   im=Image.open(E/'03_lokaal_scherm_uit.png').convert('RGB');check('power_off_masks_new_screen_not_old_position',im.getpixel((115,285))==(16,34,27),im.getpixel((115,285)))
   page.keyboard.press('F2');wait("window.beacon9_2d_state.mode==='terminal'");click(360,114);wait('window.beacon9_2d_state.local_screen_power===true');back()
   move('d','window.beacon9_2d_state.pos[0]>552');move('s','window.beacon9_2d_state.pos[1]>465');shot('04_koeler_standplek');page.keyboard.press('e');wait("window.beacon9_2d_state.mode==='cooler'");click(360,315);wait('window.beacon9_2d_state.coolant===0');click(360,315);page.wait_for_timeout(150);check('right_cooler_consumes_stock_then_refuses_no_grant',st()['coolant']==0 and st()['tokens']==120 and sum('T02_2D_MAINTENANCE /' in x for x in logs)==2);back()
   check('working_at_cooler_does_not_trigger_door',st()['door_fraction']==0)
   page.keyboard.press('Escape');wait("window.beacon9_2d_state.mode==='menu'");saved=st();click(360,284);page.wait_for_timeout(1200);check('real_save_succeeds',any('T02_2D_SAVE / true' in x for x in logs));page.reload(wait_until='domcontentloaded');wait("window.beacon9_2d_state.mode==='menu'",30000);click(360,325);wait('window.beacon9_2d_state.restored');check('save_reload_preserves_valid_new_position_and_resources',st()['pos']==saved['pos'] and st()['coolant']==0 and st()['tokens']==saved['tokens'])
   hold('s',900);check('whole_body_foreground_boundary_solid',st()['pos'][1]<=524.1,st()['pos']);move('a','window.beacon9_2d_state.pos[0]<492')
   page.keyboard.down('w')
   try:
    wait('window.beacon9_2d_state.door_fraction>.1 && window.beacon9_2d_state.door_fraction<.95');check('part_open_door_keeps_physical_gate',st()['door_gate_collision_enabled'] and st()['pos'][1]>377,st()['pos'])
    wait('window.beacon9_2d_state.pos[1]<355')
   finally:page.keyboard.up('w')
   wait('window.beacon9_2d_state.door_passable');check('fully_open_releases_gate_without_animation_bypass',not st()['door_gate_collision_enabled'] and st()['door_leaf_offset']==94)
   hold('a',1000);q=st();check('left_jamb_radius9_stops_body',418.5<q['pos'][0]<421,q['pos']);shot('05_linker_kozijn_afdekking')
   bg=Image.open(H/'project/assets/painted/t02_approved_r3.png').convert('RGB');im=Image.open(E/'05_linker_kozijn_afdekking.png').convert('RGB');check('new_frame_pixels_occlude_actor_outside_aperture',im.crop((393,151,410,330)).tobytes()==bg.crop((393,151,410,330)).tobytes())
   page.wait_for_timeout(1500);check('door_stays_open_with_real_actor_in_passage',st()['door_fraction']==1 and st()['room_id']=='T-02');move('w',"window.beacon9_2d_state.room_id==='N-03'");cross=st()['last_crossing'];check('real_left_lane_crossing_preserves_lateral_position',cross['lateral_fraction']<.01 and abs(cross['arrival_position'][0]-(272+176*cross['lateral_fraction']))<.001,cross);shot('06_N03_ongewijzigd');page.wait_for_timeout(750);check('no_room_bounce',st()['room_id']=='N-03')
   if st()['pos'][0]<278:move('d','window.beacon9_2d_state.pos[0]>278')
   move('s',"window.beacon9_2d_state.room_id==='T-02'");cross=st()['last_crossing'];check('real_return_maps_into_new_T02_aperture',419<=cross['arrival_position'][0]<=559 and cross['arrival_position'][1]==353,cross)
   move('d','window.beacon9_2d_state.pos[0]>554');hold('d',500);check('right_jamb_radius9_stops_body',557<st()['pos'][0]<560,st()['pos']);shot('07_rechter_kozijn')
   move('a','window.beacon9_2d_state.pos[0]<491');move('w',"window.beacon9_2d_state.room_id==='N-03'");move('w',"window.beacon9_2d_state.room_id==='S-04'");check('original_N03_S04_connection_remains_playable',st()['last_crossing']['station_door_id']=='internal-25' and st()['model_context']=='servers');move('w','window.beacon9_2d_state.pos[1]<406');hold('w',900);check('R05_still_physically_closed',st()['room_id']=='S-04' and st()['pos'][1]>395)
   move('s',"window.beacon9_2d_state.room_id==='N-03'");move('s','window.beacon9_2d_state.pos[1]>488');page.wait_for_timeout(1600);check('S04_door_closes_normally',st()['doors']['internal-25']['fraction']==0);move('s',"window.beacon9_2d_state.room_id==='T-02'");move('s','window.beacon9_2d_state.pos[1]>487');page.wait_for_timeout(1800);check('T02_door_closes_after_roundtrip',st()['door_fraction']==0);shot('08_speelbaar_terug')
   check('roundtrip_no_resource_or_safety_injection',st()['coolant']==0 and st()['tokens']==120 and st()['eva_safety']==initial['eva_safety']);check('no_script_or_page_errors',not any('SCRIPT ERROR' in x or x.startswith('ERROR:') or 'PAGEERROR' in x for x in logs),[x for x in logs if 'ERROR' in x]);last=st()
  except Exception as e:
   error=str(e)
   try:shot('FOUT');last=st()
   except Exception:pass
  finally:
   report={'passed':error is None,'error':error,'count':len(checks),'checks':checks,'last_state':last,'scope':'Actual Godot WebGL real keyboard/mouse, readonly observation only; isolated fresh browser storage. No teleports, scene-state injection, grants or interlock bypass. Not native performance certification.'};(O/'RUNTIME_CHECKS.json').write_text(json.dumps(report,indent=2)+'\n');(E/'console.log').write_text('\n'.join(logs));print(json.dumps(report,indent=2));b.close()
 if error:raise SystemExit(1)
if __name__=='__main__':run()
