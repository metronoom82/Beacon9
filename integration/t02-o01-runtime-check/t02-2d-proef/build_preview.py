"""Build the isolated Godot 2D pilot; reuse existing web runtime read-only, never 8090."""
from pathlib import Path
import json,subprocess,os,hashlib
ROOT=Path(__file__).resolve().parents[1];HERE=Path(__file__).resolve().parent
from apply_geometry import apply_all
apply_all()
OUT=ROOT/'build/t02-2d-proef/web';OUT.mkdir(parents=True,exist_ok=True)
tool=ROOT/'build/t02-2d-proef/tool';tool.mkdir(exist_ok=True);(tool/'project.godot').write_text('config_version=5\n')
engine=ROOT/'.cache/beacon9-control-tools/Godot_v4.8-stable_linux.x86_64'
env={**os.environ,'XDG_DATA_HOME':str(ROOT/'build/t02-2d-proef/userdata'),'XDG_CACHE_HOME':str(ROOT/'build/t02-2d-proef/cache'),'XDG_CONFIG_HOME':str(ROOT/'build/t02-2d-proef/config')}
r=subprocess.run([str(engine),'--headless','--path',str(tool),'--script',str(HERE/'pack.gd'),'--',str(HERE/'project'),str(OUT/'index.pck')],capture_output=True,text=True,timeout=45,env=env);print(r.stdout,r.stderr);r.check_returncode()
base=ROOT/'build/beacon9-machine-controls/browserpreview'
for name in ['index.js','index.wasm','index.audio.worklet.js','index.audio.position.worklet.js']:
 link=OUT/name
 if not link.exists():link.symlink_to(base/name)
config={'args':[],'canvasResizePolicy':0,'executable':'index','experimentalVK':False,'fileSizes':{'index.pck':(OUT/'index.pck').stat().st_size,'index.wasm':(base/'index.wasm').stat().st_size},'focusCanvas':True,'gdextensionLibs':[],'ensureCrossOriginIsolationHeaders':True}
html='''<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BEACON9 — T-02 ↔ N-03 ↔ S-04 / QA O-01</title><style>*{box-sizing:border-box}html,body{margin:0;background:#101e24;color:#c4c8ae;font:14px monospace;min-height:100%;}body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:12px;gap:10px}canvas{display:block;width:720px;height:540px;max-width:none;image-rendering:pixelated;outline:none;box-shadow:0 14px 50px #0008}#stage:fullscreen{display:flex;align-items:center;justify-content:center;background:#090f12;width:100vw;height:100vh}#boot{position:fixed;inset:0;display:grid;place-items:center;background:#101e24;z-index:2}header,footer{width:720px;display:flex;justify-content:space-between;gap:16px;font-size:12px;color:#9bac9f}button{background:#34483f;border:1px solid #84977d;color:#d0d3b3;font:inherit;padding:6px 10px;cursor:pointer}@media(max-width:743px){body{align-items:flex-start;justify-content:flex-start}}</style><header><span>BEACON9 / T-02 ↔ N-03 ↔ S-04 · QA O-01</span><button id="full">Fullscreen</button></header><div id="stage"><canvas id="canvas" width="720" height="540" tabindex="0">Je browser heeft canvas nodig.</canvas></div><footer><span>WASD / pijlen · E bedienen · F2 T-02/S-04 · Esc menu</span><span>QA O-01 via menu · geen fysieke route</span></footer><div id="boot">Godot 2D laden…</div><script src="index.js"></script><script>
const canvas=document.getElementById('canvas'),boot=document.getElementById('boot');
const config=__CONFIG__;config.canvas=canvas;
new Engine(config).startGame({onProgress:(a,b)=>{boot.textContent='Godot 2D laden… '+(b?Math.round(100*a/b)+'%':'')}}).then(()=>{boot.remove();canvas.focus()}).catch(e=>{boot.textContent='Starten mislukt: '+e;console.error(e)});
document.getElementById('full').onclick=async()=>{try{if(!document.fullscreenEnabled)throw Error();await document.getElementById('stage').requestFullscreen();canvas.focus()}catch(e){alert('Open deze live-preview in een nieuw tabblad voor fullscreen.')}};
document.addEventListener('fullscreenchange',()=>{const scale=document.fullscreenElement?Math.max(1,Math.floor(Math.min(innerWidth/720,innerHeight/540))):1;canvas.style.width=(720*scale)+'px';canvas.style.height=(540*scale)+'px'});
</script></html>'''.replace('__CONFIG__',json.dumps(config))
(OUT/'index.html').write_text(html)
manifest={'scope':'Isolated actual Godot 2D T02/N03/S04 technical pilot plus QA-only O-01 direct scene blockout; original game/export/saves protected','project':str(HERE/'project'),'pack_bytes':(OUT/'index.pck').stat().st_size,'pack_sha256':hashlib.sha256((OUT/'index.pck').read_bytes()).hexdigest(),'runtime_reused_read_only':str(base),'native_target_performance':'not certified','o01':'Procedural relative-unit blockout / QA-only direct menu entry / no physical door or room route / physical scale and fit NOT_EVALUATED / art not approved','art':'Painted T02 / N03 / S04 via original internal-15 and internal-25; plan-first S04 assembly; original server actions and pixel-exact source character crops; remaining original exits closed; O-01 remains an unapproved relative-unit QA blockout'}
(HERE/'BUILD_MANIFEST.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps(manifest,indent=2))
