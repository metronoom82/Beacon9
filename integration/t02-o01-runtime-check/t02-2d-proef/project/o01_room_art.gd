extends Node2D
## Procedural relative-unit blockout. Not final art, hardware-fit, or physical-scale approval.
var game:Node2D
var foreground:bool=false
func _ready()->void:
 texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
func _element(id:String)->Dictionary:
 return game.layout.get("visual",{}).get(id,{})
func _bounds(id:String)->Rect2:
 var item:Dictionary=_element(id)
 if item.get("kind","")=="rect":return Rect2(float(item.x),float(item.y),float(item.width),float(item.height))
 if item.get("kind","")=="polygon":
  var points:Array=item.points;var left:float=INF;var top:float=INF;var right:float=-INF;var bottom:float=-INF
  for p:Array in points:left=minf(left,float(p[0]));top=minf(top,float(p[1]));right=maxf(right,float(p[0]));bottom=maxf(bottom,float(p[1]))
  return Rect2(left,top,right-left,bottom-top)
 return Rect2()
func _shape_points(item:Dictionary,factor:float=1.0)->PackedVector2Array:
 var result:=PackedVector2Array();var points:Array=[]
 if item.get("kind","")=="polygon":points=item.points
 elif item.get("kind","")=="rect":
  var x:float=float(item.x);var y:float=float(item.y);var w:float=float(item.width);var h:float=float(item.height)
  points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
 if points.is_empty():return result
 var center:=Vector2.ZERO
 for p:Array in points:center+=Vector2(float(p[0]),float(p[1]))
 center/=float(points.size())
 for p:Array in points:result.append(center+(Vector2(float(p[0]),float(p[1]))-center)*factor)
 return result
func _poly(points:Array,color:String)->void:
 var packed:=PackedVector2Array()
 for p:Array in points:packed.append(Vector2(float(p[0]),float(p[1])))
 draw_colored_polygon(packed,Color(color))
func _text(value:String,at:Vector2,size:int=9,color:String="cbd0b3")->void:
 if game.font!=null:draw_string(game.font,at,value,HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(color))
func _monitor(id:String,label:String,primary:bool=false)->void:
 var item:Dictionary=_element(id);var outer:PackedVector2Array=_shape_points(item,1.0);var inner:PackedVector2Array=_shape_points(item,.82)
 if outer.size()<3:return
 draw_colored_polygon(outer,Color("202d30"));draw_colored_polygon(inner,Color("6b7568"))
 var b:Rect2=_bounds(id);var screen:=Rect2(b.position+Vector2(5,5),b.size-Vector2(10,10))
 var on:bool=bool(game.o01_state.powered) if primary else true
 draw_rect(screen,Color("102b28") if on else Color("111a1c"))
 var color:Color=Color("96bd8d") if on else Color("626c64")
 if primary:
  if on:
   draw_line(screen.position+Vector2(5,8),screen.position+Vector2(screen.size.x-7,8),color,1)
   draw_line(screen.position+Vector2(5,13),screen.position+Vector2(screen.size.x*.62,13),Color("6d9a75"),1)
   draw_line(screen.position+Vector2(5,18),screen.position+Vector2(screen.size.x*.78,18),Color("587e68"),1)
   _text("ORISON",screen.position+Vector2(5,screen.size.y-5),6,"b3c6a2")
   if game.o01_state.diagnostic_passed:_text("SELF TEST / OK",screen.position+Vector2(5,screen.size.y-13),5,"a5c88f")
  else:
   _text("OFFLINE",screen.position+Vector2(4,screen.size.y*.62),6,"707a70")
 else:
  draw_line(screen.position+Vector2(4,7),screen.position+Vector2(screen.size.x-4,7),color,1)
  draw_line(screen.position+Vector2(4,12),screen.position+Vector2(screen.size.x*.72,12),Color("658a70"),1)
  draw_line(screen.position+Vector2(4,17),screen.position+Vector2(screen.size.x*.84,17),Color("526e61"),1)
 if b.size.y>55:_text(label,Vector2(b.position.x+3,b.position.y+b.size.y+10),7,"c1c5a7")
func _room_back()->void:
 draw_rect(Rect2(0,0,720,540),Color("101c22"))
 _poly([[0,0],[720,0],[720,176],[0,176]],"26393c")
 _poly([[0,160],[720,160],[720,540],[0,540]],"263639")
 draw_line(Vector2(0,174),Vector2(720,174),Color("a2a68b"),3)
 # Outer viewport / distant field is decorative only and contains no walkable entrance.
 draw_rect(Rect2(35,22,650,140),Color("10191e"));draw_rect(Rect2(42,28,636,128),Color("0d2027"))
 for i:int in 32:
  var x:float=50.+float((i*97)%620);var y:float=34.+float((i*41)%111)
  draw_rect(Rect2(x,y,1+(i%2),1),Color("9aa694") if i%4==0 else Color("52696d"))
 _poly([[70,133],[140,102],[190,118],[233,93],[300,126],[361,110],[425,135],[493,104],[552,120],[623,91],[666,128],[666,156],[70,156]],"213237")
 draw_rect(Rect2(35,22,650,140),Color("77827a"),false,3)
 # Structural wall ribs, cable trough, and the console's upper work surface.
 for x:int in [18,172,548,700]:draw_line(Vector2(x,0),Vector2(x,174),Color("405151"),2)
 draw_rect(Rect2(180,11,362,5),Color("62716b"));draw_rect(Rect2(185,12,142,2),Color("a6a88d"))
 var desk:Array=_element("desk-visible").get("points",[])
 if not desk.is_empty():_poly(desk,"4a5752")
 var top:Array=[[18,180],[698,180],[720,202],[650,260],[130,260],[18,220]]
 _poly(top,"68726a")
 draw_line(Vector2(20,181),Vector2(697,181),Color("a8a88a"),2)
 draw_line(Vector2(131,261),Vector2(650,261),Color("26383a"),2)
 # Back-row screens are rendered from the same layout polygons used by the raster.
 _monitor("life-support-screen","LIFE / EVA")
 _monitor("route-screen","ROUTE")
 _monitor("primary-screen","PRIMARY",true)
 _monitor("comms-screen","COMMS")
 # Switch/indicator rail; all controls are local demo UI, not model patch points.
 var rail:Rect2=_bounds("control-rail")
 draw_rect(rail,Color("303f3d"));draw_rect(Rect2(rail.position+Vector2(3,3),rail.size-Vector2(6,6)),Color("202f31"))
 for i:int in 8:
  var x:float=rail.position.x+11+float(i)*34
  draw_rect(Rect2(x,rail.position.y+8,16,3),Color("9b8c61") if i==4 else Color("789081"))
  draw_circle(Vector2(x+8,rail.position.y+18),2,Color("8a9878") if i%3==0 else Color("aa805e"))
 _text("LOCAL PROPOSAL / NO CABLE PATCH",Vector2(rail.position.x+5,rail.position.y-3),6,"c4bd91")
 # Seat in the open floor, not a collision-changing decorative object.
 draw_rect(Rect2(300,286,120,72),Color("303b3a"));draw_rect(Rect2(305,292,110,61),Color("495852"))
 draw_rect(Rect2(302,354,116,22),Color("2a3536"));draw_line(Vector2(360,376),Vector2(360,411),Color("68746c"),5)
 draw_line(Vector2(326,412),Vector2(394,412),Color("68746c"),4)
 # Hardware-specific computer blockout, aligned to the canonical collision footprint.
 var idx:int=int(game.o01_state.computer_index);var display:String=str(game.o01_state.display)
 if idx==0:
  var ibm:Rect2=_bounds("computer-bay");draw_rect(ibm,Color("aaa58e"));draw_rect(Rect2(ibm.position+Vector2(4,4),Vector2(ibm.size.x-8,ibm.size.y-8)),Color("837d6b"));draw_rect(Rect2(ibm.position+Vector2(10,ibm.size.y-8),Vector2(22,2)),Color("242d2d"));draw_circle(ibm.position+Vector2(ibm.size.x-10,ibm.size.y/2.),2,Color("7c9a75"));_text("IBM PC/AT 5170",ibm.position+Vector2(1,-4),7)
 elif idx==1:
  var hp:Rect2=_bounds("computer-bay");draw_rect(hp,Color("8d9790"));draw_rect(Rect2(hp.position+Vector2(5,5),hp.size-Vector2(10,10)),Color("56625f"));draw_rect(Rect2(hp.position.x+10,hp.position.y+13,5,hp.size.y-27),Color("303b3d"));draw_rect(Rect2(hp.position.x+20,hp.position.y+16,hp.size.x-27,5),Color("303b3d"));draw_circle(hp.position+Vector2(hp.size.x-10,hp.position.y+12),3,Color("9b7758"));_text("HP Z800",hp.position+Vector2(2,-4),7)
 else:
  var win:PackedVector2Array=_shape_points(_element("computer-bay"),1.0);draw_colored_polygon(win,Color("4b5555"));draw_colored_polygon(_shape_points(_element("computer-bay"),.82),Color("858a7c"));var wb:Rect2=_bounds("computer-bay");draw_rect(Rect2(wb.position+Vector2(wb.size.x*.3,wb.size.y*.22),Vector2(wb.size.x*.38,wb.size.y*.56)),Color("202d30"));draw_circle(wb.position+Vector2(wb.size.x*.50,wb.size.y*.50),wb.size.x*.16,Color("384847"));draw_circle(wb.position+Vector2(wb.size.x*.50,wb.size.y*.50),wb.size.x*.10,Color("172426"));_text("INWIN WINBOT",wb.position+Vector2(0,-5),7)
 _text("O-01 / OPERATORKAMER",Vector2(35,14),11,"d0cba9")
 _text("RELATIVE BLOCKOUT · QA ONLY · SCALE NOT MEASURED",Vector2(197,524),8,"a4ad9c")
 if display=="aw3225qf":_text("OPTIONAL DISPLAY / AW3225QF",Vector2(479,153),6,"c7ae7d")
func _room_front()->void:
 var face:Array=_element("desk-front-occlusion").get("points",[])
 if face.is_empty():return
 _poly(face,"354441")
 draw_line(Vector2(18,300),Vector2(698,300),Color("8e9680"),2)
 draw_line(Vector2(20,317),Vector2(698,317),Color("263839"),2)
 for x:int in [44,104,145,208,579,625,672]:
  var y:float=300. if x<650 else 300.+float(x-650)*22./70.
  draw_rect(Rect2(x,y+12,26,18),Color("2a3838"));draw_rect(Rect2(x+4,y+16,4,3),Color("938c64"));draw_line(Vector2(x+2,y+28),Vector2(x+23,y+28),Color("64766a"),1)
 _poly([[650,218],[720,202],[720,475],[650,480]],"465450")
 draw_line(Vector2(660,236),Vector2(710,224),Color("879080"),2)
 for i:int in 5:draw_rect(Rect2(667,255+i*25,34,12),Color("293a39"))
 _text("SERVICE / O-01",Vector2(666,371),7,"c5be9a")
func _draw()->void:
 if game==null or game.room_id!="O-01":return
 if foreground:
  _room_front()
  if not game.o01_notice.is_empty():
   draw_rect(Rect2(52,478,616,24),Color("142426"));draw_rect(Rect2(52,478,616,24),Color("778479"),false,1);_text(game.o01_notice.substr(0,88),Vector2(60,494),8,"d0cba9")
 else:_room_back()
