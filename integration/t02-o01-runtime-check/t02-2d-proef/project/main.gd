extends Node2D
## Isolated true-2D T02 pilot. Original simulation and save scripts are unchanged copies.
const ModelScript=preload("res://scripts/relay_model.gd")
const StoreScript=preload("res://session_store.gd")
const Policy=preload("res://session_policy.gd")
const Prop=preload("res://prop.gd")
var model:RefCounted
var store:RefCounted
var font:FontFile
var player:CharacterBody2D
var avatar:Sprite2D
var door_left:StaticBody2D
var door_right:StaticBody2D
var door_barrier:StaticBody2D
var collider_cooler:StaticBody2D
var collider_desk:StaticBody2D
var door_fraction:float=0.
var door_wanted:bool=false
var door_hold:float=0.
var clock:float=0.
var visual_clock:float=0.
var telemetry_elapsed:float=0.
var facing:int=0
var mode:String="menu"
var previous_mode:String="world"
var local_power:Dictionary={}
var ui:CanvasLayer
var panel:PanelContainer
var box:VBoxContainer
var output:RichTextLabel
var entry:LineEdit
var message:Label
var props:Array[Node2D]=[]
var room_boundary_seen:bool=false
var restored:bool=false
var asset:Texture2D
var local_text:String=""
func _ready()->void:
 font=FontFile.new();font.data=FileAccess.get_file_as_bytes("res://assets/terminal.ttf");font.antialiasing=TextServer.FONT_ANTIALIASING_NONE
 model=ModelScript.new();model.context="technique";local_power=Policy.defaults(model.s).local_power
 store=StoreScript.new();store.base="user://t02-2d-pilot-v1"
 _inputs();_physics_world();_art();_ui();show_menu()
 print("T02_2D_READY / actual Godot 2D / separate user directory / no QA grants")
func _inputs()->void:
 for a:String in ["west","east","north","south","use"]:
  if not InputMap.has_action(a):InputMap.add_action(a)
 for row:Array in [["west",KEY_A],["west",KEY_LEFT],["east",KEY_D],["east",KEY_RIGHT],["north",KEY_W],["north",KEY_UP],["south",KEY_S],["south",KEY_DOWN],["use",KEY_E]]:
  var e:=InputEventKey.new();e.physical_keycode=row[1];InputMap.action_add_event(row[0],e)
func body_rect(center:Vector2,size:Vector2)->StaticBody2D:
 var body:=StaticBody2D.new();body.position=center;body.collision_layer=1;body.collision_mask=2;add_child(body)
 var col:=CollisionShape2D.new();var shape:=RectangleShape2D.new();shape.size=size;col.shape=shape;body.add_child(col);return body
func _physics_world()->void:
 # Logical units: 100 per original meter. Rendering is an independent affine projection.
 body_rect(Vector2(-6,280),Vector2(12,620));body_rect(Vector2(466,280),Vector2(12,620));body_rect(Vector2(230,566),Vector2(480,12))
 body_rect(Vector2(75,-6),Vector2(160,12));body_rect(Vector2(385,-6),Vector2(160,12))
 # Closed test boundary beyond the existing N03 threshold, not a new walkable module.
 body_rect(Vector2(230,-65),Vector2(170,12));body_rect(Vector2(149,-31),Vector2(12,62));body_rect(Vector2(311,-31),Vector2(12,62))
 collider_cooler=body_rect(Vector2(78,280),Vector2(140,220))
 collider_desk=body_rect(Vector2(394,280),Vector2(120,137.5))
 door_left=body_rect(Vector2(192.5,0),Vector2(74.4,12));door_right=body_rect(Vector2(267.5,0),Vector2(74.4,12))
 door_barrier=body_rect(Vector2(230,0),Vector2(150,22))
 player=CharacterBody2D.new();player.motion_mode=CharacterBody2D.MOTION_MODE_FLOATING;player.collision_layer=2;player.collision_mask=1;player.position=Vector2(230,430);add_child(player)
 var col:=CollisionShape2D.new();var shape:=CircleShape2D.new();shape.radius=23.;col.shape=shape;player.add_child(col)
func project(p:Vector2)->Vector2:
 var x:float=p.x/100.-2.3;var z:float=p.y/100.-2.8
 return Vector2(360.+x*100.+z*14.,330.+z*50.-x*12.).round()
func _art()->void:
 var image:=Image.new();var err:Error=image.load_png_from_buffer(FileAccess.get_file_as_bytes("res://assets/player.png"))
 assert(err==OK);asset=ImageTexture.create_from_image(image)
 avatar=Sprite2D.new();avatar.texture=asset;avatar.hframes=4;avatar.vframes=4;avatar.offset=Vector2(0,-31);avatar.scale=Vector2(2,2);avatar.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;add_child(avatar)
 for row:Array in [["cooler",Vector2(78,280)],["terminal",Vector2(394,280)],["door",Vector2(230,0)]]:
  var p:Node2D=Prop.new();p.game=self;p.kind=row[0];p.position=project(row[1]);p.z_index=roundi(p.position.y);add_child(p);props.append(p)
func _ui()->void:
 ui=CanvasLayer.new();add_child(ui)
 panel=PanelContainer.new();panel.position=Vector2(48,26);panel.size=Vector2(624,488);ui.add_child(panel)
 var style:=StyleBoxFlat.new();style.bg_color=Color("172b29");style.border_color=Color("a4a58d");style.set_border_width_all(3);style.set_content_margin_all(18);panel.add_theme_stylebox_override("panel",style)
 var theme:=Theme.new();theme.default_font=font;theme.default_font_size=13;theme.set_color("font_color","Label",Color("c5c8aa"));theme.set_color("font_color","Button",Color("cccfb3"));panel.theme=theme
 box=VBoxContainer.new();box.add_theme_constant_override("separation",9);panel.add_child(box)
func clear_panel(title:String)->void:
 panel.show()
 for n:Node in box.get_children():box.remove_child(n);n.queue_free()
 var l:=Label.new();l.text=title;l.add_theme_font_size_override("font_size",18);box.add_child(l)
 output=null;entry=null;message=null
func paragraph(text:String,size:int=13)->Label:
 var l:=Label.new();l.text=text;l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;l.add_theme_font_size_override("font_size",size);box.add_child(l);return l
func button(text:String,action:Callable)->Button:
 var b:=Button.new();b.text=text;b.custom_minimum_size.y=32;b.pressed.connect(action);box.add_child(b);return b
func show_menu()->void:
 previous_mode=mode if mode!="menu" else "world";mode="menu";clear_panel("BEACON9 / T-02 — 2D-PROEF")
 paragraph("Vaste schuine ruimte · vrij rondlopen · werkende apparatuur\nTechnische proef; nog geen definitieve art of complete game.")
 paragraph("WASD / pijlen: lopen\nE: dichtstbijzijnde bereikbare apparaat gebruiken\nF2: lokaal ORISON-scherm · Escape: terug / pauzemenu\n\nDe oorspronkelijke game en saves blijven onaangeraakt.")
 button("VERDER IN T-02",world)
 button("PROEF OPSLAAN",func():save_pilot();show_menu();paragraph(local_text))
 button("PROEF LADEN",load_pilot)
 button("NIEUWE PROEF — aparte opslag",fresh)
func fresh()->void:
 model=ModelScript.new();model.context="technique";local_power=Policy.defaults(model.s).local_power;player.position=Vector2(230,430);facing=0;door_fraction=0.;door_hold=0.;room_boundary_seen=false;restored=false;world()
func world()->void:mode="world";panel.hide();Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
func accessible(kind:String)->bool:
 var target:Vector2=Vector2(155.8,209) if kind=="cooler" else Vector2(377.1,280.8)
 if player.position.distance_to(target)>320.:return false
 if kind=="cooler" and player.position.x<148.:return false
 if kind=="terminal" and player.position.x>334.:return false
 var q:=PhysicsRayQueryParameters2D.create(player.position,target,1)
 q.exclude=[player.get_rid(),collider_cooler.get_rid() if kind=="cooler" else collider_desk.get_rid()]
 return get_world_2d().direct_space_state.intersect_ray(q).is_empty()
func nearest()->String:
 var best:String="";var distance:float=INF
 for kind:String in ["cooler","terminal"]:
  var at:Vector2=Vector2(155.8,209) if kind=="cooler" else Vector2(377.1,280.8)
  var d:float=player.position.distance_to(at)
  if d<distance and accessible(kind):distance=d;best=kind
 return best
func use_nearest()->void:
 var kind:String=nearest()
 if kind=="cooler":show_cooler()
 elif kind=="terminal":show_terminal()
func show_cooler()->void:
 if not accessible("cooler"):return
 mode="cooler";clear_panel("LS / KOELVERDELER — TECHNIEK")
 paragraph("TE-01 · gesloten koelkring · lokaal onderhoud",12)
 var instrument:Control=load("res://cooler_panel.gd").new();instrument.game=self;instrument.custom_minimum_size.y=100;box.add_child(instrument)
 paragraph("Temperatuur en koelinstelling uit de bestaande simulatie.\nServiceklep / 24 V · onderhoud volgens bestaande spelregels.",12)
 message=paragraph("Voorraad koelmiddel: "+str(model.s.stock.coolant)+" · geen gratis aanvulling",14);message.custom_minimum_size.y=36
 button("KOELKRING ONDERHOUDEN — verbruikt 1 koelmiddel",func():
  model.context="technique";local_text=model.hardware("repair_cooling");show_cooler();message.text=local_text+"\nVoorraad: "+str(model.s.stock.coolant);print("T02_2D_MAINTENANCE / "+local_text))
 button("TERUG NAAR DE RUIMTE",world)
func show_terminal()->void:
 if not accessible("terminal"):return
 mode="terminal";clear_panel("ORISON / TECHNIEK")
 if not local_power.technique:
  paragraph("Lokaal scherm UIT. Geen toegang tot commando-invoer.")
  button("FYSIEK SCHERM AAN",func():local_power.technique=true;show_terminal());button("TERUG",world);return
 paragraph("Lokaal apparaat · status / system start / help",11)
 output=RichTextLabel.new();output.bbcode_enabled=false;output.custom_minimum_size.y=246;output.size_flags_vertical=Control.SIZE_EXPAND_FILL;output.add_theme_color_override("default_color",Color("9abc83"));box.add_child(output)
 output.text="ORISON OS / TECHNIQUE\n"+model.status()+"\n"
 entry=LineEdit.new();entry.placeholder_text="ORISON > opdracht";entry.custom_minimum_size.y=30;box.add_child(entry);entry.text_submitted.connect(command)
 var row:=HBoxContainer.new();box.add_child(row)
 for spec:Array in [["UITVOEREN",func():command(entry.text)],["SCHERM UIT",func():local_power.technique=false;show_terminal()],["TERUG",world]]:
  var b:=Button.new();b.text=spec[0];b.custom_minimum_size.y=30;b.pressed.connect(spec[1]);row.add_child(b)
 entry.call_deferred("grab_focus")
func command(text:String)->void:
 if mode!="terminal" or not local_power.technique:return
 model.context="technique";var response:String=model.command(text);output.append_text("\n> "+text+"\n"+response+"\n");output.scroll_to_line(output.get_line_count()-1);entry.clear();print("T02_2D_COMMAND / "+text)
func _unhandled_input(event:InputEvent)->void:
 if event is InputEventKey and event.pressed and not event.echo:
  if event.keycode==KEY_ESCAPE:
   if mode=="world":show_menu()
   else:world()
   get_viewport().set_input_as_handled()
  elif mode=="world" and event.is_action_pressed("use"):use_nearest();get_viewport().set_input_as_handled()
  elif mode=="world" and event.keycode==KEY_F2:show_terminal();get_viewport().set_input_as_handled()
func _physics_process(dt:float)->void:
 if mode=="menu":return
 clock+=dt
 var dx:float=absf(player.position.x-230.);var dz:float=absf(player.position.y)
 if dx<111. and dz<180.:door_hold=clock+1.15
 door_wanted=clock<door_hold
 if not door_wanted and dx<99. and dz<58. and door_fraction>.001:door_wanted=true
 door_fraction=move_toward(door_fraction,1. if door_wanted else 0.,dt/.72)
 var smooth:float=door_fraction*door_fraction*(3.-2.*door_fraction)
 door_left.position.x=192.5-smooth*79.5;door_right.position.x=267.5+smooth*79.5
 door_barrier.get_child(0).set_deferred("disabled",door_fraction>=.995)
 if mode!="world":player.velocity=Vector2.ZERO;return
 var move:Vector2=Input.get_vector("west","east","north","south")
 player.velocity=move*320.;player.move_and_slide()
 if move.length()>.1:
  if absf(move.x)>absf(move.y):facing=2 if move.x<0 else 3
  else:facing=1 if move.y<0 else 0
 if player.position.y< -12. and not room_boundary_seen:
  room_boundary_seen=true;print("T02_2D_THRESHOLD / physically crossed internal-15; N03 outside this pilot")
func _process(dt:float)->void:
 visual_clock+=dt
 if mode!="menu":model.tick(minf(dt,.1))
 if avatar!=null:
  avatar.position=project(player.position);avatar.z_index=roundi(avatar.position.y);avatar.frame_coords=Vector2i(int(visual_clock*8.)%4 if player.velocity.length()>1. and mode=="world" else 0,facing)
 for p:Node2D in props:p.queue_redraw()
 queue_redraw();telemetry_elapsed+=dt
 if OS.has_feature("web") and telemetry_elapsed>.15:
  telemetry_elapsed=0.;JavaScriptBridge.eval("window.beacon9_2d_state="+JSON.stringify(snapshot()))
func snapshot()->Dictionary:
 return {"pilot":"T02 actual Godot 2D","mode":mode,"pos":[player.position.x,player.position.y],"door_fraction":door_fraction,"door_wanted":door_wanted,"door_passable":door_fraction>=.995,"threshold_crossed":room_boundary_seen,"heat":model.s.heat,"coolant":model.s.stock.coolant,"tokens":model.s.tokens,"local_power":local_power.technique,"restored":restored,"fps":Engine.get_frames_per_second(),"game_time":model.s.time,"viewport":[get_viewport_rect().size.x,get_viewport_rect().size.y]}
func save_pilot()->bool:
 var scene:Dictionary=Policy.defaults(model.s);scene.local_power=local_power.duplicate(true);scene.doors["internal-15"].fraction=door_fraction;scene.doors["internal-15"].wanted=door_wanted;scene.doors["internal-15"].presence_remaining=clampf(door_hold-clock,0.,1.15)
 var data:Dictionary={"x":player.position.x/100.-2.3,"y":.87,"z":player.position.y/100.-8.6,"yaw":float(facing),"pitch":0.,"seated":false,"scene":scene}
 var ok:bool=store.write(model,data);local_text="Proef opgeslagen in aparte opslag." if ok else store.error;print("T02_2D_SAVE / "+str(ok));return ok
func load_pilot()->void:
 var result:Dictionary=store.load_into(model)
 if not result.get("ok",false):show_menu();paragraph(store.error);return
 var data:Dictionary=result.player
 player.position=Vector2((float(data.get("x",0.))+2.3)*100.,(float(data.get("z",-4.3))+8.6)*100.)
 facing=clampi(roundi(data.get("yaw",0.)),0,3);var scene:Dictionary=data.get("scene",Policy.defaults(model.s));local_power=scene.local_power.duplicate(true);door_fraction=scene.doors["internal-15"].fraction;door_wanted=scene.doors["internal-15"].wanted;door_hold=clock+float(scene.doors["internal-15"].presence_remaining);model.context="technique";restored=true;world();print("T02_2D_LOAD / restored own pilot save")
func poly(points:Array,c:String)->void:draw_colored_polygon(PackedVector2Array(points),Color(c))
func _draw()->void:
 if font==null:return
 draw_rect(Rect2(0,0,720,540),Color("14232a"))
 var nw:Vector2=project(Vector2(0,0));var ne:Vector2=project(Vector2(460,0));var sw:Vector2=project(Vector2(0,560));var se:Vector2=project(Vector2(460,560));var up:=Vector2(0,-120)
 poly([nw,ne,se,sw],"34474a");poly([nw+up,ne+up,ne,nw],"596d70");poly([nw+up,nw,sw,sw+up],"526566")
 # Solid panel bays rather than wireframe grids.
 for i:int in 5:
  var a:Vector2=nw.lerp(ne,float(i)/5.);var b:Vector2=nw.lerp(ne,float(i+1)/5.)
  poly([a+Vector2(3,-114),b+Vector2(-3,-114),b+Vector2(-3,-10),a+Vector2(3,-10)],"657679" if i%2==0 else "617275")
 draw_line(nw,sw,Color("a4a789"),4);draw_line(ne,se,Color("617370"),3)
 # Cold ceiling strip and cable trough are drawn at fixed world positions.
 poly([Vector2(190,75),Vector2(411,48),Vector2(428,56),Vector2(207,83)],"24383e")
 poly([Vector2(204,74),Vector2(409,49),Vector2(414,53),Vector2(209,78)],"c8d2bb")
 draw_line(Vector2(110,122),Vector2(515,74),Color("344a4e"),8)
 for offset:int in [-2,1,3]:draw_line(Vector2(110,122+offset),Vector2(515,74+offset),Color("948b62") if offset==1 else Color("6a8581"),1)
 draw_string(font,Vector2(424,94),"T-02 / TECHNIEK",HORIZONTAL_ALIGNMENT_LEFT,-1,12,Color("d3d0ae"))
 draw_string(font,Vector2(429,108),"ORISON / SERVICE 24V",HORIZONTAL_ALIGNMENT_LEFT,-1,8,Color("b0b49b"))
 # Static pixel wear: no random flicker, dust simulation or new objects blocking paths.
 for i:int in 44:
  var x:float=172.+float((i*67)%414);var y:float=310.+float((i*37)%131)
  draw_rect(Rect2(x,y,2+(i%3),1),Color("3c5051"))
 draw_line(sw,se,Color("1b3036"),10)
 draw_string(font,Vector2(211,492),"T-02 / TECHNISCHE 2D-PROEF",HORIZONTAL_ALIGNMENT_LEFT,-1,9,Color("8c9f94"))
 if room_boundary_seen:draw_string(font,Vector2(264,181),"N-03 / grens proef",HORIZONTAL_ALIGNMENT_LEFT,-1,8,Color("b4b99b"))
