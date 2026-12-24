extends Node2D
## Original procedural pixel presentation for the technical pilot, not final art approval.
var kind:String="cooler"
var game:Node2D
func poly(points:Array,color:String)->void:
 draw_colored_polygon(PackedVector2Array(points),Color(color))
func rect(x:float,y:float,w:float,h:float,c:String)->void:draw_rect(Rect2(x,y,w,h),Color(c))
func label_at(text:String,pos:Vector2,size:int=9,c:String="c4c4a8")->void:draw_string(game.font,pos,text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(c))
func _draw()->void:
 if game==null:return
 if kind=="cooler":cooler()
 elif kind=="terminal":terminal()
 elif kind=="door":door()
func cooler()->void:
 # The art is mounted at the original TE-01 footprint; meters read model state.
 poly([Vector2(-57,-4),Vector2(39,10),Vector2(69,-9),Vector2(-23,-25)],"17252a")
 poly([Vector2(-62,-145),Vector2(-37,-156),Vector2(-37,-8),Vector2(-62,2)],"6b7874")
 poly([Vector2(-37,-156),Vector2(45,-144),Vector2(66,-156),Vector2(-16,-169)],"b7b79b")
 poly([Vector2(-37,-156),Vector2(45,-144),Vector2(45,8),Vector2(-37,-5)],"a6aa91")
 poly([Vector2(45,-144),Vector2(66,-156),Vector2(66,-4),Vector2(45,8)],"5b6a65")
 poly([Vector2(-29,-130),Vector2(14,-124),Vector2(14,-24),Vector2(-29,-30)],"767e71")
 draw_line(Vector2(-30,-131),Vector2(15,-125),Color("c7c5a8"),2)
 rect(-32,-144,64,10,"353f3c");label_at("LS / 24V",Vector2(-28,-136),8)
 for y:int in [-111,-76]:
  draw_circle(Vector2(30,y),12,Color("263b3d"));draw_circle(Vector2(30,y),9,Color("c4c3a3"));draw_arc(Vector2(30,y),7,-2.8,-.25,12,Color("59625a"),1)
  var angle:float=-2.6+clampf((float(game.model.s.heat)-10.)/80.,0.,1.)*2.5 if y==-111 else -1.8
  draw_line(Vector2(30,y),Vector2(30,y)+Vector2.from_angle(angle)*7,Color("803f36"),1)
 poly([Vector2(-22,-57),Vector2(10,-53),Vector2(10,-33),Vector2(-22,-37)],"263c3b")
 label_at(str(roundi(game.model.s.heat))+" C",Vector2(-19,-45),8,"adc697")
 label_at(str(roundi(float(game.model.s.cooling)*100.))+" %",Vector2(-19,-36),7,"adc697")
 draw_circle(Vector2(30,-31),10,Color("303c39"));draw_arc(Vector2(30,-31),8,0,TAU,18,Color("964b3d"),3)
 draw_line(Vector2(22,-31),Vector2(38,-31),Color("a96149"),2);draw_line(Vector2(30,-39),Vector2(30,-23),Color("a96149"),2)
 rect(-23,-112,24,12,"b1a17a");label_at("INS. 08",Vector2(-21,-104),6,"333e3d")
 for x:int in [-25,9]:
  for y:int in [-123,-29]:rect(x,y,2,2,"37433f")
 draw_line(Vector2(-51,-150),Vector2(-51,-180),Color("4b6767"),5)
 draw_line(Vector2(-50,-176),Vector2(-5,-169),Color("90885d"),3)
func terminal()->void:
 poly([Vector2(-57,0),Vector2(30,13),Vector2(63,-8),Vector2(-27,-22)],"18272c")
 for x:int in [-42,30]:draw_line(Vector2(x,-10),Vector2(x,32),Color("55666a"),5)
 poly([Vector2(-53,-22),Vector2(25,-10),Vector2(57,-30),Vector2(-21,-42)],"9e9f89")
 poly([Vector2(-53,-22),Vector2(25,-10),Vector2(25,-3),Vector2(-53,-15)],"5d6d69")
 rect(-18,-88,53,49,"535f57");rect(-15,-86,47,43,"b0ae8c");rect(-9,-80,36,28,"142c26")
 if game.local_power.technique:
  for i:int in 4:rect(-6,-77+i*5,25-i*3,1,"7eae83")
  label_at("ORISON",Vector2(-6,-53),6,"a8c19a")
 else:label_at("OFF",Vector2(0,-61),7,"69766a")
 rect(-3,-38,15,6,"69776a")
 poly([Vector2(-24,-25),Vector2(8,-20),Vector2(19,-28),Vector2(-13,-33)],"455651")
 for i:int in 5:draw_line(Vector2(-17+i*5,-28),Vector2(-12+i*5,-24),Color("8d9b84"),1)
 rect(38,-39,9,14,"c1b89b");rect(40,-38,5,2,"3f514c")
func door()->void:
 # Authoritative fraction also controls the two physical 2D leaves.
 rect(-84,-139,168,18,"374950");rect(-77,-135,154,10,"152b2d");label_at("N-03 / KNOOPPUNT",Vector2(-68,-127),9)
 rect(-81,-119,8,119,"61716d");rect(73,-119,8,119,"61716d");rect(-73,-119,146,119,"101d23")
 var offset:float=(game.door_fraction*game.door_fraction*(3.-2.*game.door_fraction))*79.5
 for side:int in [-1,1]:
  var x:float=side*36.5-35.5+side*offset
  rect(x,-116,71,114,"657573");rect(x+4,-112,63,106,"7e8880")
  rect(x+11,-104,15,68,"263e43");rect(x+13,-101,3,62,"516b6a")
  rect(x+7,-27,56,13,"394c4b");rect(x+6,-114,2,108,"9ea58e")
  for y:int in [-101,-40]:rect(x+57,y,4,4,"334b4c")
 rect(-3-offset,-117,3,116,"233539");rect(1+offset,-117,3,116,"233539")
 rect(85,-91,26,35,"33484b");rect(89,-87,18,9,"9ba68b" if game.door_fraction>=.995 else "a38b59")
 label_at("OPEN" if game.door_fraction>=.995 else ("DICHT" if game.door_fraction<=.001 else "BEW."),Vector2(87,-68),6)
 rect(-81,0,162,5,"70817b");draw_line(Vector2(-73,4),Vector2(73,4),Color("263a3c"),1)
