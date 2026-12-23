extends RefCounted
## Serializable physical runtime contract, independent from art and model mission data.
const DOORS:Array=["internal-5","internal-15","internal-25","internal-35","dock","eva_inner","eva_outer"]
const LEGACY_SCREENS:Array=["operator","radio","technique","servers","dock","eva"]
const SCREENS:Array=["operator","radio","technique","servers","dock","eva","capsule"]
static func number(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v))
static func exact(d:Dictionary,fields:Array)->bool:
 if d.size()!=fields.size():return false
 for key:String in fields:
  if not d.has(key):return false
 return true
static func defaults(core:Dictionary)->Dictionary:
 var doors:Dictionary={};var power:Dictionary={}
 for id:String in DOORS:
  var f:float=1. if (id=="eva_inner" and core.eva.inner) or (id=="eva_outer" and core.eva.outer) else 0.
  doors[id]={"fraction":f,"wanted":f>0.,"presence_remaining":0.,"manual_open":false,"manual_remaining":0.}
 for id:String in SCREENS:power[id]=true
 return {"schema":1,"doors":doors,"local_power":power}
static func default_o01_room()->Dictionary:
 return {"schema":1,"computer_index":0,"powered":false,"diagnostic_passed":false,"display":"standard"}
static func valid_o01_room(value:Variant)->bool:
 if not value is Dictionary or not exact(value,["schema","computer_index","powered","diagnostic_passed","display"]):return false
 if not number(value.schema) or float(value.schema)!=1.:return false
 if not number(value.computer_index) or floor(float(value.computer_index))!=float(value.computer_index) or float(value.computer_index)<0 or float(value.computer_index)>2:return false
 if typeof(value.powered)!=TYPE_BOOL or typeof(value.diagnostic_passed)!=TYPE_BOOL:return false
 if value.diagnostic_passed and not value.powered:return false
 if typeof(value.display)!=TYPE_STRING or value.display not in ["standard","aw3225qf"]:return false
 if value.display=="aw3225qf" and value.computer_index!=2:return false
 return true
static func valid_player(value:Variant,core:Dictionary)->bool:
 if not value is Dictionary:return false
 for key in value:
  if key not in ["x","y","z","yaw","pitch","seated","scene"]:return false
 for key:String in ["x","y","z","yaw","pitch"]:
  if value.has(key) and not number(value[key]):return false
 if value.has("seated") and not value.seated is bool:return false
 if not value.has("scene"):return true # v0.7 model+position saves: normalized by scene loader.
 if not valid_scene(value.scene,core):return false
 if value.scene.schema==3 and value.scene.view.room_id=="O-01":
  # O-01's relative position lives only in view.position; never duplicate it in legacy XYZ.
  for key:String in ["x","y","z"]:
   if value.has(key):return false
 return true
static func valid_scene(value:Variant,core:Dictionary)->bool:
 if not value is Dictionary:return false
 if not number(value.get("schema",null)) or floor(float(value.schema))!=float(value.schema):return false
 var scene_schema:int=int(value.schema)
 if scene_schema==1:
  if not exact(value,["schema","doors","local_power"]):return false
 elif scene_schema==2:
  if not exact(value,["schema","doors","local_power","view"]) or not value.view is Dictionary or not exact(value.view,["room_id","position"]):return false
  if value.view.room_id not in ["T-02","N-03","S-04"] or not value.view.position is Array or value.view.position.size()!=2:return false
  for n in value.view.position:
   if not number(n):return false
  if float(value.view.position[0])<0 or float(value.view.position[0])>720 or float(value.view.position[1])<0 or float(value.view.position[1])>600:return false
 elif scene_schema==3:
  if not exact(value,["schema","doors","local_power","view","rooms"]):return false
  if not value.view is Dictionary or not exact(value.view,["room_id","position"]):return false
  if value.view.room_id not in ["T-02","N-03","S-04","O-01"] or not value.view.position is Array or value.view.position.size()!=2:return false
  for n in value.view.position:
   if not number(n):return false
  if float(value.view.position[0])<0 or float(value.view.position[0])>720 or float(value.view.position[1])<0 or float(value.view.position[1])>540:return false
  if not value.rooms is Dictionary or not exact(value.rooms,["O-01"]) or not valid_o01_room(value.rooms["O-01"]):return false
 else:return false
 if not value.doors is Dictionary or not exact(value.doors,DOORS) or not value.local_power is Dictionary:return false
 if scene_schema==3:
  if not exact(value.local_power,SCREENS):return false
 elif not exact(value.local_power,SCREENS) and not exact(value.local_power,LEGACY_SCREENS):return false
 for key:String in value.local_power:
  if not value.local_power[key] is bool:return false
 for id:String in DOORS:
  var row:Variant=value.doors[id]
  if not row is Dictionary or not exact(row,["fraction","wanted","presence_remaining","manual_open","manual_remaining"]):return false
  for key:String in ["fraction","presence_remaining","manual_remaining"]:
   if not number(row[key]):return false
  if float(row.fraction)<0 or float(row.fraction)>1 or float(row.presence_remaining)<0 or float(row.presence_remaining)>1.150001 or float(row.manual_remaining)<0 or float(row.manual_remaining)>6.000001:return false
  if not row.wanted is bool or not row.manual_open is bool:return false
  if id.begins_with("eva") and (float(row.manual_remaining)>0 or float(row.presence_remaining)>0):return false
 var inner:float=value.doors.eva_inner.fraction;var outer:float=value.doors.eva_outer.fraction
 if inner>.001 and outer>.001:return false
 if inner>.001 and float(core.eva.pressure)<100:return false
 if outer>.001 and (float(core.eva.pressure)>1 or not core.eva.suit or not core.eva.test or not core.eva.tether):return false
 return true
