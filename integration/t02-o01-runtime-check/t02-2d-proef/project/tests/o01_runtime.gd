extends SceneTree
## White-box integration fixtures. Real keyboard-only browser interaction is tested separately.
const Policy=preload("res://session_policy.gd")
var rows:Array=[]
var game:Variant
var bases:Array[String]=[]
func check(label:String,condition:bool,detail:Variant=null)->void:
 rows.append({"name":label,"passed":condition,"detail":detail})
 if not condition:push_error("O01 TEST FAIL / "+label+" / "+str(detail))
func new_base(label:String)->String:
 var value:String="user://o01-runtime-"+label+"-"+str(Time.get_ticks_usec())
 bases.append(value);return value
func cleanup(base:String)->void:
 for suffix:String in [".a.json",".b.json",".a.json.tmp",".b.json.tmp",".import.tmp"]:
  var path:String=base+suffix
  if FileAccess.file_exists(path):DirAccess.remove_absolute(path)
func file_hash(path:String)->String:
 if not FileAccess.file_exists(path):return ""
 return FileAccess.get_file_as_string(path).sha256_text()
func interaction_position(kind:String)->Vector2:
 var row:Dictionary=game.interaction_object(kind)
 return game.vec(row.approach) if not row.is_empty() else Vector2(-999,-999)
func press_button(label:String)->bool:
 for child:Node in game.box.get_children():
  if child is Button and child.text==label:
   child.emit_signal("pressed");return true
 return false
func has_button(label:String)->bool:
 for child:Node in game.box.get_children():
  if child is Button and child.text==label:return true
 return false
func jobs_equivalent(a:Dictionary,b:Dictionary)->bool:
 if a.size()!=b.size():return false
 for id:String in a:
  if not b.has(id):return false
  var left:Dictionary=a[id];var right:Dictionary=b[id]
  if left.get("state","")!=right.get("state","") or left.get("paid",false)!=right.get("paid",false):return false
  if absf(float(left.get("progress",0.))-float(right.get("progress",0.)))>.000001 or int(left.get("generation",0))!=int(right.get("generation",0)):return false
 return true
func write_envelope(base:String,suffix:String,generation:int,state:Dictionary,player:Dictionary)->bool:
 var payload:String=JSON.stringify({"state":state,"player":player,"content_version":game.model.content.version},"",true,true)
 var envelope:Dictionary={"format":1,"generation":generation,"payload":payload,"sha256":payload.sha256_text()}
 var f:=FileAccess.open(base+suffix,FileAccess.WRITE)
 if f==null:return false
 f.store_string(JSON.stringify(envelope));f.flush();f.close();return true
func _initialize()->void:call_deferred("run")
func run()->void:
 var script:Script=load("res://painted.gd")
 game=script.new();root.add_child(game);await process_frame
 var fixture_base:String=new_base("main");game.store.base=fixture_base
 check("unique_Godot_user_namespace",ProjectSettings.get_setting("application/config/custom_user_dir_name")=="BEACON9-O01-RUNTIME-QA-20261219-7D48A4",ProjectSettings.get_setting("application/config/custom_user_dir_name"))
 check("painted_tscn_remains_default_main_scene",ProjectSettings.get_setting("application/run/main_scene")=="res://painted.tscn")
 check("one_existing_RelayModel_instance",game.model!=null and game.model.valid_state(game.model.s))
 var variants:Dictionary=game.o01_catalog.variants;var anchor_count:int=0
 for sid:String in ["MCR-IBM5170","MCR-HPZ800","MCR-WINBOT","MCR-WINBOT-AW3225QF"]:
  var variant:Dictionary=variants[sid]
  check("variant_loaded_"+sid,variant.scene_id==sid)
  check("QA_spawn_circle_fits_"+sid,game.position_fits_layout(game.vec(variant.spawn),variant))
  for target:Dictionary in variant.interactions:
   anchor_count+=1
   check("approach_fits_"+sid+"_"+str(target.interaction),game.position_fits_layout(game.vec(target.approach),variant),target.approach)
 check("all_24_runtime_anchors_checked",anchor_count==24,anchor_count)
 check("desk_collision_rejects_interior",not game.position_fits_layout(Vector2(360,220),variants["MCR-IBM5170"]))
 check("room_bounds_reject_outside",not game.position_fits_layout(Vector2(5,515),variants["MCR-IBM5170"]))
 check("IBM_bay_collision_rejects_interior",not game.position_fits_layout(Vector2(360,227),variants["MCR-IBM5170"]))
 game.qa_enter_o01();await physics_frame
 check("QA_direct_entry_is_O01",game.room_id=="O-01" and game.layout.scene_id=="MCR-IBM5170")
 var has_o01_passage:bool=false
 for obstacle:Dictionary in game.layout.objects:
  if obstacle.has("passage"):has_o01_passage=true
 check("O01_has_no_door_or_passage",game.door_runtime.is_empty() and not has_o01_passage)
 check("QA_spawn_flag_is_not_player_entry",game.layout.spawn_scope=="QA_ONLY_NOT_A_PLAYER_ENTRY")
 game.mode="world";game.player.position=Vector2(360,515);await physics_frame
 game.show_o01_panel("computer-bay")
 check("UI_reach_guard_blocks_remote_computer_panel",game.mode=="world")
 var input_model_before:Dictionary={"routes":game.model.s.routes.duplicate(true),"jobs":game.model.s.jobs.duplicate(true),"receipt_count":game.model.s.receipt_count,"ledger":game.model.s.ledger.duplicate(true),"tokens":game.model.s.tokens}
 # The current unit can only be powered, locally diagnosed, powered down, then replaced forward.
 game.player.position=interaction_position("computer-bay");await physics_frame
 check("IBM_bay_approach_physically_accessible",game.accessible("computer-bay"))
 game.show_o01_panel("computer-bay")
 check("computer_bay_panel_opened_by_nearby_E_target",game.mode=="o01-computer")
 check("power_on_button_present",press_button("LOCAL POWER ON"))
 check("only_one_active_local_computer",game.o01_state.powered and int(game.snapshot().o01_active_computers)==1)
 check("replacement_blocked_while_powered",not has_button("REPLACE WITH NEXT COMPUTER"))
 check("local_self_test_button_present",press_button("RUN LOCAL SELF-TEST"))
 check("self_test_invariant",game.o01_state.powered and game.o01_state.diagnostic_passed)
 check("power_down_button_present",press_button("LOCAL POWER OFF"))
 check("power_down_clears_diagnostic",not game.o01_state.powered and not game.o01_state.diagnostic_passed)
 check("forward_replacement_button_present",press_button("REPLACE WITH NEXT COMPUTER"));await physics_frame
 check("IBM_to_HP_is_one_forward_step",game.o01_state.computer_index==1 and game.layout.scene_id=="MCR-HPZ800" and not game.o01_state.powered)
 game.player.position=interaction_position("computer-bay");await physics_frame
 check("HP_bay_approach_physically_accessible",game.accessible("computer-bay"))
 game.show_o01_panel("computer-bay");check("HP_forward_step_button_present",press_button("REPLACE WITH NEXT COMPUTER"));await physics_frame
 check("HP_to_WINBOT_is_one_forward_step",game.o01_state.computer_index==2 and game.layout.scene_id=="MCR-WINBOT")
 game.player.position=interaction_position("computer-bay");await physics_frame;game.show_o01_panel("computer-bay")
 check("no_fourth_computer_or_skip_button",not has_button("REPLACE WITH NEXT COMPUTER"))
 check("optional_display_button_present_at_WINBOT",has_button("USE AW3225QF DISPLAY"))
 var was_powered:bool=game.o01_state.powered
 check("optional_display_action_present",press_button("USE AW3225QF DISPLAY"));await physics_frame
 check("AW3225QF_is_display_variant_not_fourth_unit",game.o01_state.computer_index==2 and game.o01_state.display=="aw3225qf" and game.o01_state.powered==was_powered and game.layout.scene_id=="MCR-WINBOT-AW3225QF")
 check("display_change_resets_diagnostic",not game.o01_state.diagnostic_passed)
 check("standard_display_restore_button_present",press_button("USE STANDARD DISPLAY"));await physics_frame
 check("standard_display_does_not_change_index_or_power",game.o01_state.computer_index==2 and game.o01_state.display=="standard" and game.o01_state.powered==was_powered)
 if not game.o01_state.powered:
  check("WINBOT_power_on_button_present",press_button("LOCAL POWER ON"))
 check("WINBOT_self_test_button_present",press_button("RUN LOCAL SELF-TEST"))
 check("WINBOT_diagnostic_invariant",game.o01_state.powered and game.o01_state.diagnostic_passed)
 # Exercise all display-only handlers and assert no route, job, receipt, ledger, or token mutations.
 game.world();game.player.position=interaction_position("primary");await physics_frame;game.show_o01_panel("primary")
 check("primary_monitor_requires_local_reach",game.mode=="o01-primary")
 check("primary_monitor_exposes_global_relay_values_read_only",game.model.s.routes==input_model_before.routes and game.model.s.jobs==input_model_before.jobs)
 game.world();game.player.position=interaction_position("life-support");await physics_frame;game.show_o01_panel("life-support")
 check("life_support_panel_uses_EVA_and_relay_sources",game.mode=="o01-life-support")
 game.world();game.player.position=interaction_position("route-screen");await physics_frame;game.show_o01_panel("route-screen")
 check("route_panel_uses_local_demo_only",game.mode=="o01-routes" and press_button("LOCAL CONNECT") and game.o01_demo.connected)
 game.world();game.player.position=interaction_position("control-rail");await physics_frame;game.show_o01_panel("control-rail")
 check("control_rail_mutates_only_local_proposal",game.mode=="o01-control-rail" and press_button("NEXT PROPOSAL") and game.o01_demo.proposal=="B")
 game.world();game.player.position=interaction_position("comms");await physics_frame;game.show_o01_panel("comms")
 check("comms_actions_are_local_drafts",game.mode=="o01-comms" and press_button("ACKNOWLEDGE LOCALLY") and game.o01_demo.acknowledged)
 check("O01_placeholders_do_not_mutate_RelayModel",game.model.s.routes==input_model_before.routes and game.model.s.jobs==input_model_before.jobs and game.model.s.receipt_count==input_model_before.receipt_count and game.model.s.ledger==input_model_before.ledger and game.model.s.tokens==input_model_before.tokens)
 check("O01_context_cannot_enable_patch",game.model.context=="operator")
 # Schema-3 save on O-01 stores the relative position once and validates it against the selected variant.
 game.world();game.player.position=interaction_position("computer-bay");await physics_frame
 var saved_position:Vector2=game.player.position;var saved_o01:Dictionary=game.o01_state.duplicate(true);var saved_model:Dictionary=game.model.s.duplicate(true)
 check("O01_player_circle_fits_before_save",game.position_fits_layout(saved_position,game.layout))
 check("schema3_O01_save_succeeds",game.save_pilot())
 var env:Dictionary=game.store.read_generation(fixture_base+".a.json");var saved_player:Dictionary=env.data.player;var saved_scene:Dictionary=saved_player.scene
 check("new_save_writes_schema3",saved_scene.schema==3 and Policy.valid_player(saved_player,game.model.s))
 check("O01_position_not_duplicated_in_legacy_XYZ",not saved_player.has("x") and not saved_player.has("y") and not saved_player.has("z"))
 var stored_o01:Dictionary=saved_scene.rooms["O-01"]
 check("O01_room_record_is_saved",int(stored_o01.computer_index)==saved_o01.computer_index and stored_o01.powered==saved_o01.powered and stored_o01.diagnostic_passed==saved_o01.diagnostic_passed and stored_o01.display==saved_o01.display)
 check("schema3_room_view_is_O01",saved_scene.view.room_id=="O-01" and saved_scene.view.position==[saved_position.x,saved_position.y])
 game.o01_state=Policy.default_o01_room();game.model.s.tokens=1.;game.mode="menu";game.load_pilot();await process_frame
 check("schema3_O01_load_restores_room_position_and_state",game.room_id=="O-01" and game.player.position==saved_position and game.o01_state==saved_o01)
 check("schema3_load_restores_tokens",game.model.s.tokens==saved_model.tokens,{"actual":game.model.s.tokens,"saved":saved_model.tokens})
 check("schema3_load_restores_routes",game.model.s.routes==saved_model.routes,{"actual":game.model.s.routes,"saved":saved_model.routes})
 check("schema3_load_restores_jobs",jobs_equivalent(game.model.s.jobs,saved_model.jobs))
 check("schema3_load_restores_receipt_count",game.model.s.receipt_count==saved_model.receipt_count,{"actual":game.model.s.receipt_count,"saved":saved_model.receipt_count})
 # Room state persists when the active view is elsewhere; explicit save is the migration boundary.
 game.qa_exit_o01();await physics_frame
 check("QA_exit_returns_to_T02_without_new_route",game.room_id=="T-02" and game.door_runtime.size()>0)
 check("schema3_non_O01_save_retains_O01_room_record",game.save_pilot())
 var latest:Dictionary=game.store.read_generation(fixture_base+".b.json");var latest_o01:Dictionary=latest.data.player.scene.rooms["O-01"];check("O01_state_persists_outside_current_view",latest.data.player.scene.view.room_id=="T-02" and int(latest_o01.computer_index)==saved_o01.computer_index and latest_o01.powered==saved_o01.powered and latest_o01.display==saved_o01.display)
 # Schema-1/2 data still loads without automatic file rewrite; IBM/off/standard exists only in memory.
 var legacy_base:String=new_base("legacy");game.store.base=legacy_base
 var scene1:Dictionary=Policy.defaults(game.model.s);var legacy_player:Dictionary={"x":0.,"y":.87,"z":-3.74,"yaw":0.,"pitch":0.,"seated":false,"scene":scene1}
 check("legacy_schema1_fixture_write",game.store.write(game.model,legacy_player))
 var schema1_hash:String=file_hash(legacy_base+".a.json");game.o01_state={"schema":1,"computer_index":2,"powered":true,"diagnostic_passed":true,"display":"standard"};game.mode="menu";game.load_pilot()
 check("legacy_schema1_load_defaults_O01_in_memory",game.o01_state==Policy.default_o01_room())
 check("legacy_schema1_load_does_not_rewrite_save",file_hash(legacy_base+".a.json")==schema1_hash)
 var scene2:Dictionary=Policy.defaults(game.model.s);scene2.schema=2;scene2.view={"room_id":"T-02","position":[360.,494.]};var schema2_player:Dictionary={"x":1.,"y":.87,"z":-3.74,"yaw":0.,"pitch":0.,"seated":false,"scene":scene2}
 check("legacy_schema2_fixture_write",game.store.write(game.model,schema2_player))
 var schema2_hash_a:String=file_hash(legacy_base+".a.json");var schema2_hash_b:String=file_hash(legacy_base+".b.json")
 game.o01_state={"schema":1,"computer_index":2,"powered":true,"diagnostic_passed":true,"display":"standard"};game.load_pilot()
 check("legacy_schema2_load_defaults_O01_in_memory",game.o01_state==Policy.default_o01_room())
 check("legacy_schema2_load_does_not_rewrite_generations",file_hash(legacy_base+".a.json")==schema2_hash_a and file_hash(legacy_base+".b.json")==schema2_hash_b)
 # Invalid geometry in the newest generation falls back before model mutation; no valid candidate is non-destructive.
 var geometry_base:String=new_base("geometry");game.store.base=geometry_base
 var good_scene:Dictionary=Policy.defaults(game.model.s);good_scene.schema=3;good_scene.view={"room_id":"O-01","position":[360.,515.]};good_scene.rooms={"O-01":Policy.default_o01_room()}
 var good_player:Dictionary={"yaw":0.,"pitch":0.,"seated":false,"scene":good_scene};game.model.s.tokens=17.
 check("geometry_fixture_valid_generation_write",game.store.write(game.model,good_player,Callable(game,"saved_player_fits_geometry")))
 var bad_scene:Dictionary=good_scene.duplicate(true);bad_scene.view.position=[360.,220.];var bad_player:Dictionary=good_player.duplicate(true);bad_player.scene=bad_scene
 var bad_state:Dictionary=game.model.s.duplicate(true);bad_state.tokens=88.
 check("invalid_but_policy_valid_O01_generation_written_for_fixture",write_envelope(geometry_base,".b.json",2,bad_state,bad_player))
 check("policy_accepts_bounded_position_before_geometry_layer",Policy.valid_player(bad_player,bad_state))
 check("store_requires_geometry_callback_for_O01",not game.store.geometry_valid(bad_player,Callable()))
 var bad_file_hash:String=file_hash(geometry_base+".b.json");game.model.s.tokens=99.;var fallback:Dictionary=game.store.load_into(game.model,Callable(game,"saved_player_fits_geometry"))
 check("invalid_newest_O01_generation_falls_back",fallback.get("ok",false) and int(fallback.get("generation",0))==1 and fallback.get("ignored_generation",false) and game.model.s.tokens==17.)
 if FileAccess.file_exists(geometry_base+".a.json"):DirAccess.remove_absolute(geometry_base+".a.json")
 var before_failure:Dictionary=game.model.s.duplicate(true);var no_valid:Dictionary=game.store.load_into(game.model,Callable(game,"saved_player_fits_geometry"))
 check("no_valid_generation_does_not_mutate_model",not no_valid.get("ok",false) and game.model.s==before_failure)
 check("invalid_generation_file_is_not_rewritten",file_hash(geometry_base+".b.json")==bad_file_hash)
 var write_base:String=new_base("reject-write");game.store.base=write_base
 check("geometry_invalid_save_is_rejected",not game.store.write(game.model,bad_player,Callable(game,"saved_player_fits_geometry")))
 check("rejected_save_creates_no_generation",not FileAccess.file_exists(write_base+".a.json") and not FileAccess.file_exists(write_base+".b.json"))
 # A normal E interaction is reachable only at its candidate stand; no mouse or F2 world bypass is added.
 game.store.base=fixture_base;game.qa_enter_o01();await physics_frame;game.mode="world";game.player.position=Vector2(360,515);await physics_frame
 game.show_terminal();check("F2_terminal_bypass_disabled_in_O01",game.mode=="world")
 check("room_context_keeps_S04_patch_interlock_closed",game.model.context!="servers")
 var passed:bool=true;var failed:Array=[]
 for row:Dictionary in rows:
  if not row.passed:passed=false;failed.append(row)
 var report:Dictionary={"passed":passed,"count":rows.size(),"passed_count":rows.size()-failed.size(),"failed_count":failed.size(),"checks":rows,"scope":"Disposable Godot 4.8 headless integration fixtures with unique custom user directory and unique temporary save bases. White-box calls/position fixtures are not player-input or physical-fit approval."}
 var out:=FileAccess.open("res://../../O01_GATE3_TEST_REPORT.json",FileAccess.WRITE)
 if out!=null:out.store_string(JSON.stringify(report,"  ",true,true)+"\n");out.close()
 for base:String in bases:cleanup(base)
 print("O01_RUNTIME_FIXTURE_REPORT / "+JSON.stringify(report))
 root.remove_child(game);game.queue_free();quit(0 if passed else 1)
