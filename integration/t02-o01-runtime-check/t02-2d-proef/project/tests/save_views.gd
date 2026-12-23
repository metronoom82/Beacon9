extends SceneTree
## Save-policy fixtures for schema 1/2 compatibility and the schema-3 O-01 room record.
const Policy=preload("res://session_policy.gd")
var rows:Array=[]
func check(label:String,condition:bool)->void:
 rows.append({"name":label,"passed":condition})
func scene3(core:Dictionary,room:String="T-02",position:Array=[360.,494.])->Dictionary:
 var value:Dictionary=Policy.defaults(core);value.schema=3;value.view={"room_id":room,"position":position};value.rooms={"O-01":Policy.default_o01_room()};return value
func _initialize()->void:
 var model=load("res://scripts/relay_model.gd").new();var legacy:Dictionary=Policy.defaults(model.s)
 check("legacy_schema1_remains_valid",Policy.valid_scene(legacy,model.s))
 for id:String in ["T-02","N-03","S-04"]:
  var v2:Dictionary=legacy.duplicate(true);v2.schema=2;v2.view={"room_id":id,"position":[360.,494.]};check("schema2_compat_"+id,Policy.valid_scene(v2,model.s))
  var v3:Dictionary=scene3(model.s,id);check("schema3_view_"+id,Policy.valid_scene(v3,model.s))
 var o01:Dictionary=scene3(model.s,"O-01",[360.,515.]);check("schema3_o01_view",Policy.valid_scene(o01,model.s))
 check("o01_state_defaults_to_ibm_off_standard",o01.rooms["O-01"]=={"schema":1,"computer_index":0,"powered":false,"diagnostic_passed":false,"display":"standard"})
 var player:Dictionary={"scene":o01,"yaw":0.,"pitch":0.,"seated":false};check("o01_position_only_in_scene_view",Policy.valid_player(player,model.s))
 player.x=1.;check("o01_legacy_xyz_duplicate_rejected",not Policy.valid_player(player,model.s));player.erase("x")
 var bad:Dictionary=o01.duplicate(true);bad.rooms["O-01"].extra=true;check("o01_unknown_room_state_field_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].computer_index=3;check("fourth_computer_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].computer_index=2.5;check("fractional_computer_index_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].powered=false;bad.rooms["O-01"].diagnostic_passed=true;check("diagnostic_requires_power",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].display="aw3225qf";check("optional_display_requires_winbot",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].computer_index=2;bad.rooms["O-01"].display="aw3225qf";check("aw3225qf_is_winbot_display_not_fourth_computer",Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["O-01"].display="unlisted";check("unknown_display_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.rooms["T-02"]=Policy.default_o01_room();check("unknown_room_record_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.view.position=[720.,540.];check("schema3_canvas_boundary_values_allowed",Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.view.position=[720.01,540.];check("schema3_out_of_bounds_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.view.position=[360.,NAN];check("schema3_nan_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.extra=true;check("schema3_unknown_scene_field_rejected",not Policy.valid_scene(bad,model.s))
 bad=o01.duplicate(true);bad.local_power.erase("capsule");check("schema3_requires_full_local_power_map",not Policy.valid_scene(bad,model.s))
 bad=legacy.duplicate(true);bad.schema=2;bad.view={"room_id":"O-01","position":[360.,515.]};check("schema2_does_not_forward_read_o01",not Policy.valid_scene(bad,model.s))
 var passed:bool=true
 for row:Dictionary in rows:
  if not row.passed:passed=false
 print("O01_SAVE_VIEW_POLICY / "+JSON.stringify({"passed":passed,"count":rows.size(),"checks":rows}))
 quit(0 if passed else 1)
