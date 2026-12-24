extends SceneTree
## White-box unit fixtures only, separate from the real-input browser walkthrough.
var results:Array=[]
func check_test(label:String,ok:bool)->void:
 results.append({"name":label,"passed":ok})
 if not ok:push_error("FAIL / "+label)
func _initialize()->void:call_deferred("run")
func run()->void:
 var game:Node2D=load("res://main.gd").new();root.add_child(game);await process_frame
 check_test("new_model_valid",game.model.valid_state(game.model.s))
 check_test("own_save_namespace",ProjectSettings.get_setting("application/config/custom_user_dir_name")=="BEACON9-O01-RUNTIME-QA-20261219-7D48A4" and game.store.base=="user://t02-2d-pilot-v1")
 game.store.base="user://unit-fixture-save"
 check_test("pilot_session_schema_valid",game.save_pilot())
 var before:float=game.model.s.time;game.world();game._process(.05)
 check_test("one_tick_owner",absf(float(game.model.s.time)-before-.05)<.00001)
 game.mode="cooler";before=game.model.s.time;game._process(.05)
 check_test("simulation_keeps_running_in_closeup",absf(float(game.model.s.time)-before-.05)<.00001)
 game.mode="menu";before=game.model.s.time;game._process(.05)
 check_test("explicit_menu_pauses_simulation",game.model.s.time==before)
 game.world();game.player.position=Vector2(230,170);game._physics_process(.1);await physics_frame
 check_test("mechanical_start_fraction_partial",game.door_fraction>0. and game.door_fraction<.995)
 check_test("opening_barrier_still_solid",not game.door_barrier.get_child(0).disabled)
 for i:int in 9:game._physics_process(.1)
 await physics_frame
 check_test("fully_open_barrier_released",game.door_fraction>=.995 and game.door_barrier.get_child(0).disabled)
 game.player.position=Vector2(230,0);game.door_hold=-1.;game._physics_process(.1)
 check_test("actor_in_threshold_holds_open",game.door_fraction>=.995)
 check_test("save_open_door",game.save_pilot())
 var saved_fraction:float=game.door_fraction;game.door_fraction=0.;game.local_power.technique=false;game.load_pilot()
 check_test("restore_door_and_local_power",game.door_fraction==saved_fraction and game.local_power.technique)
 game.player.position=Vector2(230,430);game.door_hold=-1.
 game._physics_process(.1);await physics_frame
 check_test("closing_barrier_reenabled_before_passable",game.door_fraction<.995 and not game.door_barrier.get_child(0).disabled)
 for i:int in 9:game._physics_process(.1)
 check_test("closed_end_fraction_zero",game.door_fraction==0.)
 var passed:bool=true
 for row:Dictionary in results:
  if not row.passed:passed=false
 print("T02_UNIT_JSON / "+JSON.stringify({"passed":passed,"checks":results,"scope":"White-box native Godot unit fixtures; not player walkthrough or native hardware performance proof"}))
 for suffix:String in [".a.json",".b.json"]:DirAccess.remove_absolute("user://unit-fixture-save"+suffix)
 quit(0 if passed else 1)
