extends "res://main.gd"
## Painted functional slice. Asset coordinates, walk borders and props are scene-JSON driven.
var room_id:String="T-02"
var room_root:Node2D
var transition_pending:bool=false
var transition_cooldown:float=0.
var transition_count:int=0
var layout:Dictionary
var atlas_meta:Dictionary
var door_clip:Control
var leaf_images:Array[TextureRect]=[]
var walk_phase:float=0.
var moving:bool=false
var shadow:Node2D
var screen_glass:Polygon2D
var occlusion_nodes:Array[Dictionary]=[]
var texture_cache:Dictionary={}
var last_crossing:Dictionary={}
var door_runtime:Array[Dictionary]=[]
var door_states:Dictionary={}
var object_colliders:Dictionary={}
var patch_visual:Node2D
var o01_catalog:Dictionary={}
var o01_variant:Dictionary={}
var o01_state:Dictionary={}
var o01_art_back:Node2D
var o01_art_front:Node2D
var o01_demo:Dictionary={"proposal":"A","trim":0,"connected":false,"acknowledged":false,"check_in":"NOT SENT"}
var o01_notice:String=""
var o01_notice_remaining:float=0.
func _ready()->void:
 layout=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/scene.json"))
 atlas_meta=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/worker_atlas.json"))
 o01_catalog=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/o01_scenes.json"))
 o01_state=Policy.default_o01_room()
 super._ready();store.base="user://painted-station-v4";print("T02_PAINTED_READY / measured atlas / JSON room registry / v4 saves / QA-only O-01")
func body_rect(center:Vector2,size:Vector2)->StaticBody2D:
 var body:=StaticBody2D.new();body.position=center;body.collision_layer=1;body.collision_mask=2;room_root.add_child(body)
 var col:=CollisionShape2D.new();var shape:=RectangleShape2D.new();shape.size=size;col.shape=shape;body.add_child(col);return body
func object(id:String)->Dictionary:
 for row:Dictionary in layout.objects:
  if row.id==id:return row
 return {}
func texture(path:String)->Texture2D:
 if texture_cache.has(path):return texture_cache[path]
 var im:=Image.new();var err:Error=im.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/painted/"+path));assert(err==OK)
 var result:=ImageTexture.create_from_image(im);texture_cache[path]=result;return result
func vec(a:Array)->Vector2:return Vector2(float(a[0]),float(a[1]))
func polygon(points:Array)->PackedVector2Array:
 var result:=PackedVector2Array()
 for at:Array in points:result.append(vec(at))
 return result
func inside(point:Vector2,points:Array)->bool:
 return Geometry2D.is_point_in_polygon(point,polygon(points))
func depth_at(segment:Array,x:float)->float:
 var a:Vector2=vec(segment[0]);var b:Vector2=vec(segment[1])
 return lerpf(a.y,b.y,clampf((x-a.x)/maxf(b.x-a.x,.0001),0.,1.))
func _occlusion_art()->void:
 for obj:Dictionary in layout.objects:
  if not obj.has("occlusion"):continue
  var config:Dictionary=obj.occlusion
  if config.polygons.is_empty():continue
  var layer:=Node2D.new();layer.name="Occlusion_"+str(obj.id);room_root.add_child(layer)
  for points:Array in config.polygons:
   var cut:=Polygon2D.new();cut.texture=texture(config.texture);cut.polygon=polygon(points);cut.uv=polygon(points);cut.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;layer.add_child(cut)
  occlusion_nodes.append({"id":obj.id,"node":layer,"config":config})
func solid_polygon(points:Array)->StaticBody2D:
 var b:=StaticBody2D.new();b.collision_layer=1;b.collision_mask=2;room_root.add_child(b)
 var c:=CollisionPolygon2D.new();var p:=PackedVector2Array()
 for at:Array in points:p.append(vec(at))
 c.polygon=p;b.add_child(c);return b
func room_file(id:String)->String:
 return {"T-02":"scene.json","N-03":"n03_scene.json","S-04":"s04_scene.json"}[id]
func room_context()->String:
 return {"T-02":"technique","N-03":"junction","S-04":"servers","O-01":"operator"}[room_id]
func o01_variant_for_state(state:Dictionary)->Dictionary:
 var index:int=int(state.get("computer_index",0));var display:String=str(state.get("display","standard"))
 var key:String="MCR-IBM5170" if index==0 else "MCR-HPZ800" if index==1 else "MCR-WINBOT-AW3225QF" if display=="aw3225qf" else "MCR-WINBOT"
 var variants:Dictionary=o01_catalog.get("variants",{})
 var value:Variant=variants.get(key,{})
 return value.duplicate(true) if value is Dictionary else {}
func set_o01_layout()->void:
 o01_variant=o01_variant_for_state(o01_state);layout=o01_variant.duplicate(true)
func primary_id()->String:return str(layout.get("primary_door_id","internal-15"))
func door_state(id:String)->Dictionary:
 if not door_states.has(id):door_states[id]={"fraction":0.,"wanted":false,"hold_until":0.}
 return door_states[id]
func sync_primary()->void:
 var state:Dictionary=door_state(primary_id());door_fraction=state.fraction;door_wanted=state.wanted;door_hold=state.hold_until
 for row:Dictionary in door_runtime:
  if row.data.station_door_id==primary_id():door_left=row.bodies[0];door_right=row.bodies[1];door_barrier=row.barrier
func _physics_world()->void:
 room_root=Node2D.new();add_child(room_root);door_runtime.clear();object_colliders.clear()
 var boundary:Array=layout.walk_boundary
 for i:int in boundary.size():
  var a:Vector2=vec(boundary[i]);var b:Vector2=vec(boundary[(i+1)%boundary.size()]);var wall:=StaticBody2D.new();wall.collision_layer=1;wall.collision_mask=2;room_root.add_child(wall)
  var c:=CollisionShape2D.new();var shape:=SegmentShape2D.new();shape.a=a;shape.b=b;c.shape=shape;wall.add_child(c)
 for obj:Dictionary in layout.objects:
  if obj.has("passage"):
   var gate:StaticBody2D=solid_polygon(obj.collider_polygon);var widths:Array=obj.get("leaf_widths",[float(obj.width)/2.,float(obj.width)/2.]);var x:float=float(obj.portal_rect[0]);var bodies:Array=[]
   for width:float in widths:
    var body:StaticBody2D=body_rect(Vector2(x+width/2.,float(obj.threshold[1])),Vector2(width-float(obj.leaf_physics.width_inset),float(obj.leaf_physics.height)));bodies.append(body);x+=width
   door_runtime.append({"data":obj,"barrier":gate,"bodies":bodies,"widths":widths,"visuals":[],"closed_x":[]});door_state(obj.station_door_id)
  else:object_colliders[obj.id]=solid_polygon(obj.collider_polygon)
 collider_cooler=object_colliders.get("cooler_te01");collider_desk=object_colliders.get("orison_te02")
 player=CharacterBody2D.new();player.motion_mode=CharacterBody2D.MOTION_MODE_FLOATING;player.collision_layer=2;player.collision_mask=1;player.position=vec(layout.spawn);room_root.add_child(player)
 var c:=CollisionShape2D.new();var circle:=CircleShape2D.new();circle.radius=layout.player.radius;c.shape=circle;player.add_child(c);sync_primary()
func project(p:Vector2)->Vector2:return p.round()
func _art()->void:
 if room_id=="O-01":
  o01_art_back=load("res://o01_room_art.gd").new();o01_art_back.game=self;o01_art_back.z_index=-100;room_root.add_child(o01_art_back)
  o01_art_front=load("res://o01_room_art.gd").new();o01_art_front.game=self;o01_art_front.foreground=true;o01_art_front.z_index=300;room_root.add_child(o01_art_front)
 else:
  var bg:=Sprite2D.new();bg.texture=texture(layout.background.file);bg.centered=false;bg.z_index=-100;room_root.add_child(bg)
  for row:Dictionary in door_runtime:
   var d:Dictionary=row.data
   if d.moving_leaf_occlusion.is_empty():continue
   var r:Array=d.portal_rect;var clip:=Control.new();clip.position=Vector2(r[0],r[1]);clip.size=Vector2(r[2],r[3]);clip.clip_contents=true;clip.mouse_filter=Control.MOUSE_FILTER_IGNORE;clip.z_index=roundi(d.occlusion.depth_segment[0][1]);room_root.add_child(clip)
   for leaf_meta:Dictionary in d.moving_leaf_occlusion:
    var points:PackedVector2Array=polygon(leaf_meta.polygon_local);var leaf:=TextureRect.new();leaf.size=Vector2(points[1].x,points[2].y);leaf.position=vec(leaf_meta.closed_origin)-vec([r[0],r[1]]);leaf.mouse_filter=Control.MOUSE_FILTER_IGNORE;clip.add_child(leaf);row.visuals.append(leaf);row.closed_x.append(leaf.position.x)
    var cut:=Polygon2D.new();cut.texture=texture(leaf_meta.file);cut.polygon=points;cut.uv=points;cut.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;leaf.add_child(cut)
  if room_id in ["T-02","S-04"]:
   var screen:Dictionary=object("orison_te02" if room_id=="T-02" else "server_terminal");screen_glass=Polygon2D.new();screen_glass.polygon=polygon(screen.screen_polygon);screen_glass.color=Color("10221b");screen_glass.z_index=roundi(depth_at(screen.occlusion.depth_segment,(float(screen.screen_bounds[0])+float(screen.screen_bounds[2])/2.)))+1 if room_id=="T-02" else 381;room_root.add_child(screen_glass)
  if room_id=="S-04":
   patch_visual=load("res://patch_visual.gd").new();patch_visual.game=self;patch_visual.z_index=397;room_root.add_child(patch_visual)
 avatar=Sprite2D.new();asset=texture(atlas_meta.atlas);avatar.texture=asset;avatar.hframes=int(atlas_meta.atlas_size[0])/int(atlas_meta.cell[0]);avatar.vframes=int(atlas_meta.atlas_size[1])/int(atlas_meta.cell[1]);avatar.offset=vec(atlas_meta.cell)/2.-vec(atlas_meta.ground_anchor);avatar.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;room_root.add_child(avatar);_occlusion_art()
func fresh()->void:
 if room_id!="T-02":_change_room("T-02",Vector2(360,486),0)
 door_states.clear();model=ModelScript.new();model.context="technique";local_power=Policy.defaults(model.s).local_power;o01_state=Policy.default_o01_room();o01_demo={"proposal":"A","trim":0,"connected":false,"acknowledged":false,"check_in":"NOT SENT"};o01_notice="";player.position=vec(layout.spawn);facing=0;door_fraction=0.;door_hold=0.;room_boundary_seen=false;restored=false;world()
func interaction_object(kind:String)->Dictionary:
 if room_id=="T-02":return object("cooler_te01" if kind=="cooler" else "orison_te02") if kind in ["cooler","terminal"] else {}
 if room_id=="S-04":
  for obj:Dictionary in layout.objects:
   if obj.get("interaction","")==kind:return obj
 if room_id=="O-01":
  for obj:Dictionary in layout.interactions:
   if obj.get("interaction","")==kind:return obj
 return {}
func accessible(kind:String)->bool:
 var obj:Dictionary=interaction_object(kind)
 if obj.is_empty():return false
 if player.position.distance_to(vec(obj.approach))>float(obj.reach):return false
 var q:=PhysicsRayQueryParameters2D.create(player.position,vec(obj.approach),1);q.exclude=[player.get_rid()]
 if object_colliders.has(obj.id):q.exclude.append(object_colliders[obj.id].get_rid())
 return get_world_2d().direct_space_state.intersect_ray(q).is_empty()
func nearest()->String:
 var kinds:Array=["cooler","terminal"] if room_id=="T-02" else ["terminal","patch","rack_install","rack_repair"] if room_id=="S-04" else ["primary","life-support","route-screen","comms","control-rail","computer-bay"] if room_id=="O-01" else []
 var answer:String="";var best:float=INF
 for kind:String in kinds:
  var obj:Dictionary=interaction_object(kind);var distance:float=player.position.distance_to(vec(obj.approach))
  if distance<best and accessible(kind):best=distance;answer=kind
 return answer
func use_nearest()->void:
 var kind:String=nearest()
 if kind=="cooler":show_cooler()
 elif kind=="terminal":show_terminal()
 elif kind=="patch":show_patch()
 elif kind in ["rack_install","rack_repair"]:show_rack(kind)
 elif room_id=="O-01" and not kind.is_empty():show_o01_panel(kind)
func o01_action_allowed(target:String)->bool:
 return room_id=="O-01" and mode!="menu" and accessible(target)
func o01_computer_name()->String:return ["IBM PC/AT 5170","HP Z800","InWin WINBOT"][int(o01_state.computer_index)]
func show_o01_panel(kind:String)->void:
 if room_id!="O-01" or not accessible(kind):return
 match kind:
  "computer-bay":show_o01_computer()
  "primary":show_o01_primary()
  "life-support":show_o01_life_support()
  "route-screen":show_o01_routes()
  "control-rail":show_o01_control_rail()
  "comms":show_o01_comms()
func show_o01_computer()->void:
 if not accessible("computer-bay"):return
 mode="o01-computer";clear_panel("O-01 / LOCAL COMPUTER BAY")
 paragraph("Unit %d of 3 · %s" % [int(o01_state.computer_index)+1,o01_computer_name()],15)
 paragraph("Power: %s · local self-test: %s · display: %s" % ["ON" if o01_state.powered else "OFF","PASS" if o01_state.diagnostic_passed else "NOT RUN",str(o01_state.display).to_upper()],13)
 paragraph("Maximum one active computer. Replace only after power-down; forward order only.",11)
 if o01_state.powered:
  button("LOCAL POWER OFF",func():
   if not o01_action_allowed("computer-bay"):return
   o01_state.powered=false;o01_state.diagnostic_passed=false;o01_notice="Local workstation powered down.";o01_notice_remaining=3.;_o01_redraw();show_o01_computer())
  button("RUN LOCAL SELF-TEST",func():
   if not o01_action_allowed("computer-bay") or not o01_state.powered:return
   o01_state.diagnostic_passed=true;o01_notice="Self-test complete — local UI state only.";o01_notice_remaining=3.;_o01_redraw();show_o01_computer())
 else:
  button("LOCAL POWER ON",func():
   if not o01_action_allowed("computer-bay"):return
   o01_state.powered=true;o01_state.diagnostic_passed=false;o01_notice="Local workstation powered. No relay power changed.";o01_notice_remaining=3.;_o01_redraw();show_o01_computer())
  if int(o01_state.computer_index)<2:
   button("REPLACE WITH NEXT COMPUTER",func():
    if not o01_action_allowed("computer-bay") or o01_state.powered or int(o01_state.computer_index)>=2:return
    o01_state.computer_index=int(o01_state.computer_index)+1;o01_state.powered=false;o01_state.diagnostic_passed=false;o01_state.display="standard";_rebuild_o01_variant(player.position);world();o01_notice="Replacement installed. Walk to the new local bay; no model or route state changed.";o01_notice_remaining=6.;print("O01_COMPUTER / forward replacement / "+o01_computer_name()))
 if int(o01_state.computer_index)==2:
  var next_display:String="aw3225qf" if o01_state.display=="standard" else "standard"
  button("USE AW3225QF DISPLAY" if next_display=="aw3225qf" else "USE STANDARD DISPLAY",func():
   if not o01_action_allowed("computer-bay") or int(o01_state.computer_index)!=2:return
   o01_state.display=next_display;o01_state.diagnostic_passed=false;_rebuild_o01_variant(player.position);_o01_redraw();show_o01_computer();print("O01_DISPLAY / "+str(o01_state.display)))
 button("BACK TO O-01",world)
func show_o01_primary()->void:
 if not accessible("primary"):return
 mode="o01-primary";clear_panel("O-01 / PRIMARY MONITOR")
 paragraph("Local client output — placeholder UI; no station or network link.",12)
 paragraph("Computer: "+o01_computer_name()+" · power "+("ON" if o01_state.powered else "OFF"),13)
 paragraph("Self-test: "+("PASS" if o01_state.diagnostic_passed else "NOT RUN")+" · display: "+str(o01_state.display).to_upper(),12)
 paragraph("GLOBAL RELAY TELEMETRY / READ ONLY",11)
 paragraph("Relay heat: %.1f C · relay condition: %.0f%%" % [float(model.s.heat),float(model.s.health)],12)
 paragraph("These are RelayModel relay values, not O-01 cabin or life-support sensors.",10)
 button("BACK TO O-01",world)
func show_o01_life_support()->void:
 if not accessible("life-support"):return
 mode="o01-life-support";clear_panel("O-01 / LIFE-SUPPORT DISPLAY")
 paragraph("DEMO PANEL · placeholders are labelled; RelayModel values below retain their source names.",11)
 paragraph("DEMO ONLY / air reserve: 98% · demonstration scan: 04 · load balance: 82/84%",12)
 paragraph("GLOBAL RELAY TELEMETRY / READ ONLY",11)
 paragraph("Relay heat: %.1f C" % float(model.s.heat),13)
 paragraph("Relay condition: %.0f%%" % float(model.s.health),13)
 paragraph("EVA / airlock circuit pressure: %.1f kPa" % float(model.s.eva.pressure),13)
 paragraph("EVA bus: %s" % ("AVAILABLE" if model.s.eva.bus else "UNAVAILABLE"),13)
 paragraph("EVA fields are not cabin atmosphere readings.",10)
 button("BACK TO O-01",world)
func show_o01_routes()->void:
 if not accessible("route-screen"):return
 mode="o01-routes";clear_panel("O-01 / ROUTE & TRADE-OFF DISPLAY")
 for line:String in ["A","B"]:
  paragraph("Relay route %s / current model: %s → %s" % [line,str(model.s.routes[line].source) if model.s.routes[line].source!="" else "(unset)",str(model.s.routes[line].destination) if model.s.routes[line].destination!="" else "(unset)"],12)
 paragraph("GLOBAL RELAY ROUTES ABOVE ARE READ ONLY.",10)
 paragraph("LOCAL PROPOSAL / %s · trim %+d · %s" % [str(o01_demo.proposal),int(o01_demo.trim),"CONNECTED (LOCAL ONLY)" if o01_demo.connected else "NOT CONNECTED"],13)
 paragraph("DEMO DATA only: ETA 4.2 h · reliability placeholder 97%. No RelayModel route is changed.",10)
 button("NEXT LOCAL APPROACH",func():
  if not o01_action_allowed("route-screen"):return
  var options:Array=["A","B","C"];o01_demo.proposal=options[(options.find(o01_demo.proposal)+1)%options.size()];show_o01_routes())
 button("TRIM +1",func():
  if not o01_action_allowed("route-screen"):return
  o01_demo.trim=clampi(int(o01_demo.trim)+1,-5,5);show_o01_routes())
 button("LOCAL CONNECT" if not o01_demo.connected else "LOCAL DISCONNECT",func():
  if not o01_action_allowed("route-screen"):return
  o01_demo.connected=not o01_demo.connected;show_o01_routes())
 button("BACK TO O-01",world)
func show_o01_control_rail()->void:
 if not accessible("control-rail"):return
 mode="o01-control-rail";clear_panel("O-01 / PHYSICAL CONTROL RAIL")
 paragraph("Selector, trim and connect actions below affect the local proposal display only.",12)
 paragraph("No cable endpoints, RelayModel routes, patchbay state, jobs, receipts or tokens are written.",11)
 paragraph("Proposal %s · trim %+d · local link %s" % [str(o01_demo.proposal),int(o01_demo.trim),"ON" if o01_demo.connected else "OFF"],13)
 button("NEXT PROPOSAL",func():
  if not o01_action_allowed("control-rail"):return
  var options:Array=["A","B","C"];o01_demo.proposal=options[(options.find(o01_demo.proposal)+1)%options.size()];show_o01_control_rail())
 button("ADJUST TRIM",func():
  if not o01_action_allowed("control-rail"):return
  o01_demo.trim=clampi(int(o01_demo.trim)+1,-5,5);show_o01_control_rail())
 button("CONFIRM LOCAL" if not o01_demo.connected else "ABORT LOCAL",func():
  if not o01_action_allowed("control-rail"):return
  o01_demo.connected=not o01_demo.connected;show_o01_control_rail())
 button("BACK TO O-01",world)
func show_o01_comms()->void:
 if not accessible("comms"):return
 mode="o01-comms";clear_panel("O-01 / COMMUNICATIONS & RECEIPTS")
 paragraph("INCOMING DEMO MESSAGE / local fixture only",12)
 paragraph("“Control, this is a demonstration packet. No station link is active.”",14)
 paragraph("Local acknowledgement: "+("ACKNOWLEDGED" if o01_demo.acknowledged else "PENDING"),12)
 paragraph("Check-in: "+str(o01_demo.check_in)+" · not transmitted",12)
 button("ACKNOWLEDGE LOCALLY",func():
  if not o01_action_allowed("comms"):return
  o01_demo.acknowledged=true;show_o01_comms())
 button("DRAFT LOCAL CHECK-IN",func():
  if not o01_action_allowed("comms"):return
  o01_demo.check_in="DRAFTED — NOT SENT";show_o01_comms())
 paragraph("No network, payment, job delivery, model ledger or receipt counter is touched.",10)
 button("BACK TO O-01",world)
func _o01_redraw()->void:
 if is_instance_valid(o01_art_back):o01_art_back.queue_redraw()
 if is_instance_valid(o01_art_front):o01_art_front.queue_redraw()
func _physics_process(dt:float)->void:
 if mode=="menu":moving=false;return
 clock+=dt;transition_cooldown=maxf(0.,transition_cooldown-dt)
 for row:Dictionary in door_runtime:
  var d:Dictionary=row.data;var state:Dictionary=door_state(d.station_door_id);var sensor:Array=d.sensor_rect
  if Rect2(sensor[0],sensor[1],sensor[2],sensor[3]).has_point(player.position) or inside(player.position,d.safety_polygon):state.hold_until=clock+float(d.hold)
  state.wanted=clock<float(state.hold_until)
  if absf(player.position.y-float(d.threshold[1]))<24. and absf(player.position.x-float(d.threshold[0]))<float(d.width)/2.+10. and state.fraction>.001:state.wanted=true
  state.fraction=move_toward(float(state.fraction),1. if state.wanted else 0.,dt/float(d.duration))
  var f:float=state.fraction;var offset:float=roundf(f*f*(3.-2.*f)*float(d.leaf_slide));var x:float=d.portal_rect[0]
  for i:int in 2:
   var width:float=row.widths[i];row.bodies[i].position.x=x+width/2.+(-offset if i==0 else offset);x+=width
  row.barrier.get_child(0).set_deferred("disabled",state.fraction>=float(d.passable_fraction))
 sync_primary()
 if mode!="world":player.velocity=Vector2.ZERO;moving=false;return
 var input:Vector2=Input.get_vector("west","east","north","south");var old:Vector2=player.position
 player.velocity=input*float(layout.player.speed_pixels_per_second);player.move_and_slide();moving=input.length()>.1 and player.position.distance_to(old)>.05
 if moving:
  walk_phase+=player.position.distance_to(old)/float(layout.player.pixels_per_walk_frame)
  if absf(input.x)>absf(input.y):facing=2 if input.x<0 else 3
  else:facing=1 if input.y<0 else 0
 if room_id=="T-02" and player.position.y<357.:room_boundary_seen=true
 if not transition_pending and transition_cooldown<=0. and moving:
  for row:Dictionary in door_runtime:
   var d:Dictionary=row.data;var travel:Dictionary=d.passage;var f:float=door_state(d.station_door_id).fraction
   var forward:bool=(travel.direction=="north" and input.y<0.) or (travel.direction=="south" and input.y>0.)
   if f>=float(d.passable_fraction) and forward and inside(player.position,travel.exit_polygon):_queue_passage(travel,f);break
func _queue_passage(travel:Dictionary,fraction:float)->void:
 var target:String=travel.target_room;var destination:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/"+room_file(target)));var arrival:Dictionary={}
 for row:Dictionary in destination.objects:
  if row.id==travel.get("target_door","door_n03"):arrival=row.passage
 var a:Vector2=vec(travel.center_segment[0]);var b:Vector2=vec(travel.center_segment[1]);var u:float=clampf((player.position.x-a.x)/(b.x-a.x),0.,1.);var target_position:Vector2=vec(arrival.arrival_segment[0]).lerp(vec(arrival.arrival_segment[1]),u)
 last_crossing={"from":room_id,"to":target,"station_door_id":travel.station_door_id,"source_position":[player.position.x,player.position.y],"arrival_position":[target_position.x,target_position.y],"lateral_fraction":u,"door_fraction":fraction}
 transition_pending=true;call_deferred("_change_room",target,target_position,int(arrival.arrival_facing),str(travel.station_door_id))
func _process(dt:float)->void:
 visual_clock+=dt
 if mode!="menu":model.tick(minf(dt,.1))
 if avatar!=null:
  avatar.position=player.position.round();avatar.z_index=roundi(player.position.y)
  avatar.frame_coords=Vector2i(int(atlas_meta.walk_columns[int(walk_phase)%atlas_meta.walk_columns.size()]) if moving and mode=="world" else int(atlas_meta.idle_column),facing)
  var t:float=clampf((player.position.y-float(layout.player.depth_y[0]))/(float(layout.player.depth_y[1])-float(layout.player.depth_y[0])),0.,1.);var scale_value:float=lerpf(float(layout.player.scale_far),float(layout.player.scale_near),t);avatar.scale=Vector2.ONE*scale_value*float(atlas_meta.get("render_scale_multiplier",1.0))
  for row:Dictionary in door_runtime:
   var d:Dictionary=row.data;var f:float=door_state(d.station_door_id).fraction;var offset:float=roundf(f*f*(3.-2.*f)*float(d.leaf_slide))
   for i:int in row.visuals.size():row.visuals[i].position.x=float(row.closed_x[i])+(-offset if i==0 else offset)
  for row:Dictionary in occlusion_nodes:row.node.z_index=roundi(depth_at(row.config.depth_segment,player.position.x))
  if is_instance_valid(screen_glass):screen_glass.visible=not local_power["servers" if room_id=="S-04" else "technique"]
  if is_instance_valid(patch_visual):patch_visual.queue_redraw()
 if room_id=="O-01":
  if o01_notice_remaining>0.:o01_notice_remaining=maxf(0.,o01_notice_remaining-dt)
  else:o01_notice=""
  _o01_redraw()
 queue_redraw();telemetry_elapsed+=dt
 if OS.has_feature("web") and telemetry_elapsed>.1:
  telemetry_elapsed=0.;JavaScriptBridge.eval("window.beacon9_2d_state="+JSON.stringify(snapshot()))
func snapshot()->Dictionary:
 var s:Dictionary=super.snapshot();s["scene"]="T02-painted-v2";s["sprite_frame"]=[avatar.frame_coords.x,avatar.frame_coords.y];s["moving"]=moving;s["source_frames"]=36;s["json_layout"]=true;s["room_id"]=room_id;s["room_scene"]=layout.scene_id;s["transitions"]=transition_count;s["model_context"]=model.context;s["last_crossing"]=last_crossing
 var button_telemetry:Array=[]
 if is_instance_valid(panel) and panel.visible and is_instance_valid(box):
  for child:Node in box.get_children():
   if child is Button:
    var r:Rect2=child.get_global_rect();button_telemetry.append({"text":child.text,"rect":[r.position.x,r.position.y,r.size.x,r.size.y],"disabled":child.disabled})
 s["ui_buttons"]=button_telemetry
 if room_id=="O-01":
  s["pilot"]="O-01 actual Godot 2D / isolated QA";s["o01_state"]=o01_state.duplicate(true);s["o01_variant"]=layout.scene_id;s["o01_spawn_scope"]="QA_ONLY_NOT_A_PLAYER_ENTRY";s["o01_provisional_reach"]=16.0;s["o01_demo"]=o01_demo.duplicate(true);s["o01_notice"]=o01_notice
  s["o01_active_computers"]=1 if o01_state.powered else 0;s["o01_local_screen_power"]=o01_state.powered;s["o01_diagnostic_passed"]=o01_state.diagnostic_passed;s["o01_nearest_interaction"]=nearest();s["save_status"]=local_text
  s["routes"]=model.s.routes.duplicate(true);s["jobs"]=model.s.jobs.duplicate(true);s["receipt_count"]=model.s.receipt_count;s["ledger"]=model.s.ledger.duplicate(true);s["tokens"]=model.s.tokens;s["eva_safety"]=model.s.eva.duplicate(true)
  s["o01_geometry_fit"]=position_fits_layout(player.position,layout);s["o01_interactions"]=layout.interactions.duplicate(true);s["doors"]={};s["occlusion_layers"]=[]
  return s
 var layers:Array=[]
 for row:Dictionary in occlusion_nodes:layers.append({"id":row.id,"z":row.node.z_index,"polygon_count":row.config.polygons.size(),"actor_behind":avatar.z_index<row.node.z_index})
 s["occlusion_layers"]=layers;s["door_leaf_offset"]=roundf(door_fraction*door_fraction*(3.-2.*door_fraction)*float(object("door_n03").leaf_slide));s["door_gate_collision_enabled"]=not door_barrier.get_child(0).disabled
 var all_doors:Dictionary={}
 for row:Dictionary in door_runtime:
  var state:Dictionary=door_state(row.data.station_door_id);all_doors[row.data.station_door_id]={"fraction":state.fraction,"passable":state.fraction>=float(row.data.passable_fraction),"gate_enabled":not row.barrier.get_child(0).disabled}
 s["doors"]=all_doors;s["stock"]=model.s.stock.duplicate(true);s["capacity"]=model.s.capacity;s["routes"]=model.s.routes.duplicate(true);s["eva_safety"]=model.s.eva.duplicate(true);s["jobs"]=model.s.jobs.duplicate(true);s["local_screen_power"]=local_power["servers" if room_id=="S-04" else "technique"]
 return s
func _draw()->void:
 if player==null or mode=="menu":return
 # Ground shadow is separate, never part of a generated moving frame.
 draw_set_transform(player.position.round(),0.,Vector2(1,float(layout.player.shadow[1])/float(layout.player.shadow[0])));draw_circle(Vector2.ZERO,float(layout.player.shadow[0]),Color(0.02,.04,.045,.32));draw_set_transform(Vector2.ZERO)

func _clear_room_nodes()->void:
 if is_instance_valid(room_root):remove_child(room_root);room_root.queue_free()
 avatar=null;screen_glass=null;patch_visual=null;door_clip=null;o01_art_back=null;o01_art_front=null;leaf_images.clear();occlusion_nodes.clear();props.clear()
func _change_room(target:String,spawn:Vector2,direction:int,arrival_door:String="")->void:
 _clear_room_nodes();room_id=target
 if room_id=="O-01":set_o01_layout()
 else:layout=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/"+room_file(target)))
 _physics_world();_art();player.position=spawn;player.velocity=Vector2.ZERO
 facing=direction;moving=false;walk_phase=0.;transition_cooldown=.6;transition_pending=false;transition_count+=1;model.context=room_context()
 var id:String=arrival_door if not arrival_door.is_empty() else primary_id()
 for row:Dictionary in door_runtime:
  if row.data.station_door_id==id:door_state(id).hold_until=clock+float(row.data.hold)
 sync_primary()
 if room_id=="O-01":print("PAINTED_QA_ROOM / O-01 / direct scene-only entry; no door or route")
 else:print("PAINTED_ROOM / "+room_id+" / "+id+" / hard cut, real walk threshold")
func _rebuild_o01_variant(position:Vector2)->void:
 if room_id!="O-01":return
 _clear_room_nodes();set_o01_layout();_physics_world();_art();player.position=position;player.velocity=Vector2.ZERO;moving=false;_o01_redraw()
func show_menu()->void:
 super.show_menu()
 for child:Node in box.get_children():
  if child is Label and "BEACON9 / T-02" in child.text:child.text="BEACON9 / T-02 ↔ N-03 ↔ S-04 · QA O-01"
  if child is Button and child.text=="VERDER IN T-02":child.text="VERDER IN "+room_id
 if room_id=="O-01":button("QA EXIT TO T-02 — NO PLAYER ROUTE",Callable(self,"qa_exit_o01"))
 else:button("QA ONLY — DIRECT O-01 ROOM TEST",Callable(self,"qa_enter_o01"))
func qa_enter_o01()->void:
 if room_id=="O-01":world();return
 var candidate:Dictionary=o01_variant_for_state(o01_state);_change_room("O-01",vec(candidate.spawn),0)
 o01_notice="QA-only direct entry. No player-facing door, route, or safe-entry approval.";o01_notice_remaining=8.;world()
func qa_exit_o01()->void:
 if room_id!="O-01":return
 var t02:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://assets/painted/scene.json"))
 _change_room("T-02",vec(t02.spawn),0);o01_notice="QA exit to T-02. No O-01 route was added.";o01_notice_remaining=5.;world()
func save_pilot()->bool:
 var scene:Dictionary=Policy.defaults(model.s);scene.schema=3;scene["view"]={"room_id":room_id,"position":[player.position.x,player.position.y]};scene["rooms"]={"O-01":o01_state.duplicate(true)};scene.local_power=local_power.duplicate(true)
 for id:String in door_states:
  var state:Dictionary=door_states[id];scene.doors[id].fraction=state.fraction;scene.doors[id].wanted=state.wanted;scene.doors[id].presence_remaining=clampf(float(state.hold_until)-clock,0.,1.15)
 var data:Dictionary={"yaw":float(facing),"pitch":0.,"seated":false,"scene":scene}
 if room_id!="O-01":
  data["x"]=player.position.x/100.-2.3;data["y"]=.87;data["z"]=player.position.y/100.-8.6
 var ok:bool=store.write(model,data,Callable(self,"saved_player_fits_geometry"));local_text="Proef opgeslagen in geïsoleerde v4-opslag." if ok else store.error;print("T02_2D_SAVE / "+str(ok));return ok
func position_fits_layout(pos:Vector2,candidate:Dictionary)->bool:
 var r:float=float(candidate.player.radius)
 if not inside(pos,candidate.walk_boundary):return false
 for i:int in candidate.walk_boundary.size():
  var a:Vector2=vec(candidate.walk_boundary[i]);var b:Vector2=vec(candidate.walk_boundary[(i+1)%candidate.walk_boundary.size()])
  if pos.distance_to(Geometry2D.get_closest_point_to_segment(pos,a,b))<r-.001:return false
 for obj:Dictionary in candidate.objects:
  if obj.has("passage") and float(door_state(obj.station_door_id).fraction)>=float(obj.passable_fraction):continue
  var poly:Array=obj.collider_polygon
  if inside(pos,poly):return false
  for i:int in poly.size():
   if pos.distance_to(Geometry2D.get_closest_point_to_segment(pos,vec(poly[i]),vec(poly[(i+1)%poly.size()])))<r-.001:return false
 return true
func saved_position_fits_layout(pos:Vector2)->bool:
 # Existing T-02 redesign recovery remains isolated from other room geometry.
 return position_fits_layout(pos,layout)
func saved_player_fits_geometry(player_data:Dictionary)->bool:
 var scene:Variant=player_data.get("scene",{})
 if not scene is Dictionary or scene.get("schema",0)!=3 or not scene.get("view",{}) is Dictionary or scene.view.get("room_id","")!="O-01":return true
 if not scene.get("rooms",{}) is Dictionary or not scene.rooms.has("O-01"):return false
 var candidate:Dictionary=o01_variant_for_state(scene.rooms["O-01"])
 if candidate.is_empty():return false
 return position_fits_layout(vec(scene.view.position),candidate)
func load_pilot()->void:
 var result:Dictionary=store.load_into(model,Callable(self,"saved_player_fits_geometry"))
 if not result.get("ok",false):show_menu();paragraph(store.error);return
 var data:Dictionary=result.player;var scene:Dictionary=data.get("scene",Policy.defaults(model.s));var target:String="T-02";var pos:Vector2
 if scene.has("view"):target=scene.view.room_id;pos=vec(scene.view.position)
 else:
  var z:float=float(data.get("z",-3.74));target="N-03" if z< -8. else "T-02";pos=Vector2((float(data.get("x",0.))+2.3)*100.,(z+8.6)*100.)
  if target=="N-03":pos=Vector2(float(data.get("x",0.))*100.+360.,365.+(z+12.6)/4.*175.)
 if scene.get("schema",0)==3:
  o01_state=scene.rooms["O-01"].duplicate(true);o01_state.schema=1;o01_state.computer_index=int(o01_state.computer_index)
 else:o01_state=Policy.default_o01_room()
 o01_demo={"proposal":"A","trim":0,"connected":false,"acknowledged":false,"check_in":"NOT SENT"};o01_notice=""
 door_states.clear()
 for id:String in ["internal-15","internal-25"]:
  var d:Dictionary=scene.doors[id];door_states[id]={"fraction":d.fraction,"wanted":d.wanted,"hold_until":clock+float(d.presence_remaining)}
 local_power=scene.local_power.duplicate(true);_change_room(target,pos,clampi(roundi(data.get("yaw",0.)),0,3))
 if room_id=="T-02" and layout.get("art_revision","")=="T02-approved-redesign-r3" and not saved_position_fits_layout(player.position):
  player.position=vec(layout.spawn);print("T02_SAVE_GEOMETRY_RECOVERY / old position intersects redesigned room; original save/resources unchanged")
 sync_primary();restored=true;world();print("T02_2D_LOAD / restored v4 room "+room_id)
func show_terminal()->void:
 if room_id=="O-01":return # O-01 screens are local E-interactions; F2 is not a remote reach bypass.
 if room_id!="S-04":super.show_terminal();return
 if not accessible("terminal"):return
 mode="terminal";clear_panel("ORISON / SERVERS")
 if not local_power.servers:
  paragraph("Lokaal scherm UIT. Geen commando-invoer.");button("FYSIEK SCHERM AAN",func():local_power.servers=true;show_terminal());button("TERUG",world);return
 model.context="servers";paragraph("Lokaal rackscherm / HV-09",11)
 output=RichTextLabel.new();output.bbcode_enabled=false;output.custom_minimum_size.y=246;output.size_flags_vertical=Control.SIZE_EXPAND_FILL;output.add_theme_color_override("default_color",Color("9abc83"));box.add_child(output);output.text="ORISON OS / SERVERS\n"+model.status()+"\n"
 entry=LineEdit.new();entry.placeholder_text="ORISON > opdracht";entry.custom_minimum_size.y=30;box.add_child(entry);entry.text_submitted.connect(command)
 var row:=HBoxContainer.new();box.add_child(row)
 for spec:Array in [["UITVOEREN",func():command(entry.text)],["SCHERM UIT",func():local_power.servers=false;show_terminal()],["TERUG",world]]:
  var b:=Button.new();b.text=spec[0];b.custom_minimum_size.y=30;b.pressed.connect(spec[1]);row.add_child(b)
 entry.call_deferred("grab_focus")
func command(text:String)->void:
 if room_id=="O-01":return
 if room_id!="S-04":super.command(text);return
 if mode!="terminal" or not local_power.servers:return
 model.context="servers";var response:String=model.command(text);output.append_text("\n> "+text+"\n"+response+"\n");output.scroll_to_line(output.get_line_count()-1);entry.clear();print("S04_COMMAND / "+text)
func show_patch()->void:
 if not accessible("patch"):return
 mode="patch";model.context="servers";clear_panel("SV-03 / PATCHBAY")
 paragraph("Fysieke kabelposities / bestaande lijnen A en B",12)
 for line:String in ["A","B"]:
  for side:String in ["source","destination"]:
   paragraph(line+" / "+("IN" if side=="source" else "UIT")+" : "+str(model.s.routes[line][side]),12)
   var row:=HBoxContainer.new();box.add_child(row)
   for port:String in ["KESTREL","MIRA","S12","RELAY17","EARTH",""]:
    var b:=Button.new();b.text=port if port!="" else "LOS";b.custom_minimum_size=Vector2(86 if port!="" else 42,28);b.pressed.connect(func():model.patch(line,side,port);show_patch());row.add_child(b)
 paragraph("Kabels wijzigen alleen hier, niet via een wereldwijde terminal.",11);button("TERUG",world)
func show_rack(kind:String)->void:
 if not accessible(kind):return
 mode=kind;model.context="servers";clear_panel("SV-01 / "+("MODULEPLAATS" if kind=="rack_install" else "RELAYZEKERING"))
 paragraph("Voorraad servers: "+str(model.s.stock.server)+" / zekeringen: "+str(model.s.stock.fuse)+"\nCapaciteit: "+str(model.s.capacity)+" / belasting: "+str(model.s.clock),14)
 button("SERVERMODULE PLAATSEN" if kind=="rack_install" else "RELAYZEKERING VERVANGEN",func():local_text=model.hardware("install_server" if kind=="rack_install" else "repair_relay");show_rack(kind))
 paragraph(local_text,12);button("TERUG",world)

func _input(event:InputEvent)->void:
 # Handle back before a freshly focused LineEdit can consume Escape itself.
 if event is InputEventKey and event.pressed and not event.echo and event.keycode==KEY_ESCAPE:
  if mode=="world":show_menu()
  else:world()
  get_viewport().set_input_as_handled()
