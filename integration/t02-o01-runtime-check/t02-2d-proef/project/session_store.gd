extends "res://scripts/save_store.gd"
## Protect the newest compatible valid generation; validate model+scene before any write.
const Policy=preload("res://session_policy.gd")
const LIMIT:int=8*1024*1024
func read_generation(path:String)->Dictionary:
 if not FileAccess.file_exists(path):return {}
 var f:=FileAccess.open(path,FileAccess.READ)
 if f==null:return {}
 if f.get_length()>LIMIT:f.close();return {}
 var text:String=f.get_as_text();f.close();var parser:=JSON.new()
 if parser.parse(text)!=OK or not parser.data is Dictionary:return {}
 var env:Dictionary=parser.data
 if not Policy.exact(env,["format","generation","payload","sha256"]) or env.format!=1 or not Policy.number(env.generation) or float(env.generation)<1 or float(env.generation)>2147483646 or floor(float(env.generation))!=float(env.generation):return {}
 if not env.payload is String or not env.sha256 is String or env.sha256!=env.payload.sha256_text():return {}
 var payload:=JSON.new()
 if payload.parse(env.payload)!=OK or not payload.data is Dictionary:return {}
 var data:Dictionary=payload.data
 if not Policy.exact(data,["state","player","content_version"]) or not data.state is Dictionary or not data.player is Dictionary:return {}
 env["data"]=data;return env
func compatible(env:Dictionary,model:RefCounted)->bool:
 if env.is_empty() or env.data.content_version!=model.content.version:return false
 if not model.valid_state(env.data.state):return false
 return Policy.valid_player(env.data.player,env.data.state)
func geometry_valid(player:Dictionary,validator:Callable)->bool:
 var scene:Variant=player.get("scene",{})
 var is_o01_view:bool=scene is Dictionary and scene.get("schema",0)==3 and scene.get("view",{}) is Dictionary and scene.view.get("room_id","")=="O-01"
 if validator.is_valid():
  var result:Variant=validator.call(player)
  return typeof(result)==TYPE_BOOL and result
 return not is_o01_view
func runtime_compatible(env:Dictionary,model:RefCounted,validator:Callable)->bool:
 if not compatible(env,model):return false
 return geometry_valid(env.data.player,validator)
func write(model:RefCounted,player:Dictionary={},validator:Callable=Callable())->bool:
 error=""
 if not model.valid_state(model.s) or not Policy.valid_player(player,model.s) or not geometry_valid(player,validator):error="Ongeldige spel-, scene- of geometrische toestand; bestaande saves blijven behouden";return false
 var newest:int=0;var protected_path:String=""
 for suffix:String in [".a.json",".b.json"]:
  var path:String=base+suffix;var env:Dictionary=read_generation(path)
  if runtime_compatible(env,model,validator) and int(env.generation)>newest:newest=int(env.generation);protected_path=path
 if newest>=2147483646:error="Savegeneratielimiet bereikt; exporteer een reservekopie";return false
 var target:String=base+(".b.json" if protected_path==base+".a.json" else ".a.json")
 var payload:String=JSON.stringify({"state":model.s,"player":player,"content_version":model.content.version},"",true,true)
 var envelope:Dictionary={"format":1,"generation":newest+1,"payload":payload,"sha256":payload.sha256_text()}
 var text:String=JSON.stringify(envelope)
 if text.to_utf8_buffer().size()>LIMIT:error="Save groter dan8MiB; bestaande saves behouden";return false
 var temp:String=target+".tmp";var f:=FileAccess.open(temp,FileAccess.WRITE)
 if f==null:error="Kan tijdelijke save niet openen";return false
 f.store_string(text);f.flush();f.close()
 if not runtime_compatible(read_generation(temp),model,validator):error="Tijdelijke save kon niet worden gecontroleerd";return false
 var result:Error=DirAccess.rename_absolute(temp,target)
 if result!=OK:error="Save niet geactiveerd: "+str(result)+"; geldige herstelgeneratie behouden";return false
 return true
func load_into(model:RefCounted,validator:Callable=Callable())->Dictionary:
 error="";var candidates:Array=[];var ignored:bool=false
 for suffix:String in [".a.json",".b.json"]:
  var path:String=base+suffix;var env:Dictionary=read_generation(path)
  if not env.is_empty():candidates.append(env)
  elif FileAccess.file_exists(path):ignored=true
 candidates.sort_custom(func(a:Dictionary,b:Dictionary)->bool:return int(a.generation)>int(b.generation))
 for env:Dictionary in candidates:
  if not runtime_compatible(env,model,validator):ignored=true;continue
  # No live RelayModel or runtime-session mutation occurs until every layer validates.
  model.s=env.data.state.duplicate(true)
  if "session_mode" in model:model.session_mode=str(model.s.mission_layer.mode) if model.s.mission_layer.mode!="missions" else "sandbox"
  return {"ok":true,"player":env.data.player.duplicate(true),"generation":int(env.generation),"ignored_generation":ignored,"legacy_scene":not env.data.player.has("scene")}
 error="Geen geldige ondersteunde save; lopende sessie en bestaande bestanden zijn behouden";return {"ok":false}
func export_text(model:RefCounted,player:Dictionary,validator:Callable=Callable())->String:
 error=""
 if not model.valid_state(model.s) or not Policy.valid_player(player,model.s) or not geometry_valid(player,validator):error="Ongeldige sessie/geometrie: export geweigerd";return ""
 return super.export_text(model,player)
func import_text(text:String,model:RefCounted,validator:Callable=Callable())->bool:
 error=""
 if text.to_utf8_buffer().size()>LIMIT:error="Import groter dan8MiB geweigerd";return false
 var temp:String=base+".import.tmp";var f:=FileAccess.open(temp,FileAccess.WRITE)
 if f==null:error="Importbestand niet schrijfbaar";return false
 f.store_string(text);f.close();var env:Dictionary=read_generation(temp);DirAccess.remove_absolute(temp)
 if not runtime_compatible(env,model,validator):error="Import ongeldig/incompatibel/geometrisch ongeldig; lopende sessie en saves behouden";return false
 var previous:Dictionary=model.s
 model.s=env.data.state.duplicate(true)
 var ok:bool=write(model,env.data.player,validator)
 model.s=previous;return ok
