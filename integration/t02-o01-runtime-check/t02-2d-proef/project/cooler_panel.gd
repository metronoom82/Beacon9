extends Control
## Local front-on instrument housing, deliberately flat 2D; readings from existing model only.
var game:Node2D
func _ready()->void:mouse_filter=Control.MOUSE_FILTER_IGNORE
func r(x:float,y:float,w:float,h:float,c:String)->void:draw_rect(Rect2(x,y,w,h),Color(c))
func txt(t:String,x:float,y:float,s:int,c:String)->void:draw_string(game.font,Vector2(x,y),t,HORIZONTAL_ALIGNMENT_LEFT,-1,s,Color(c))
func _process(_dt:float)->void:queue_redraw()
func _draw()->void:
 if game==null:return
 var w:float=size.x
 r(0,0,w,100,"767f72");r(3,3,w-6,94,"adae91");r(8,8,w-16,84,"929982")
 for x:float in [13.,w-14.]:
  for y:float in [13.,86.]:
   draw_circle(Vector2(x,y),3,Color("414f48"));draw_line(Vector2(x-2,y),Vector2(x+2,y),Color("bac0a3"),1)
 r(24,19,112,62,"606c5f");r(28,22,104,55,"7b8471");txt("SERVICE / 24 V",33,34,8,"c5c4a6")
 r(34,43,78,24,"b4a475");txt("INS. 08 / TE-01",37,53,7,"3d4b40");txt("GESLOTEN KRING",37,63,7,"3d4b40");r(122,48,4,17,"303f3a")
 for item:Array in [[Vector2(168,47),"TEMP",str(roundi(game.model.s.heat))+" C",clampf((float(game.model.s.heat)-10.)/80.,0.,1.)],[Vector2(300,47),"KOELING",str(roundi(float(game.model.s.cooling)*100.))+" %",clampf(float(game.model.s.cooling)/2.,0.,1.)]]:
  var at:Vector2=item[0];draw_circle(at,30,Color("414e47"));draw_circle(at,26,Color("d2cbae"));draw_arc(at,22,-2.8,-.3,20,Color("737865"),1)
  for i:int in 6:
   var angle:float=-2.8+i*.5;draw_line(at+Vector2.from_angle(angle)*18.,at+Vector2.from_angle(angle)*22.,Color("646e5e"),1)
  var angle:float=-2.8+float(item[3])*2.5;draw_line(at,at+Vector2.from_angle(angle)*19.,Color("823f31"),2);draw_circle(at,3,Color("6c6d55"))
  txt(str(item[1]),at.x-17,at.y+17,7,"4e5e4e");r(at.x+35,29,76,37,"243f33");txt(str(item[2]),at.x+40,46,14,"b0c79c");txt("LOKAAL",at.x+42,59,7,"8dac81")
 var at:=Vector2(w-55,48);draw_circle(at,30,Color("4e5c50"));draw_arc(at,23,0,TAU,24,Color("954e3b"),6);draw_line(at+Vector2(-22,0),at+Vector2(22,0),Color("a75f43"),4);draw_line(at+Vector2(0,-22),at+Vector2(0,22),Color("a75f43"),4);draw_circle(at,6,Color("6d5341"));txt("KOELKRING",w-82,89,8,"31483b")
