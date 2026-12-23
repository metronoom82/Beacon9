extends Node2D
## Existing route state -> physical leads. No decorative prewired routes.
var game:Node2D
func _draw()->void:
 if game==null:return
 var meta:Dictionary=game.object("patchbay");var sockets:Dictionary=meta.socket_positions
 for line:String in ["A","B"]:
  var route:Dictionary=game.model.s.routes[line];var points:=PackedVector2Array()
  if route.source!="" and route.destination!="":
   var a:Vector2=game.vec(sockets[line+"_source"][route.source]);var b:Vector2=game.vec(sockets[line+"_destination"][route.destination])
   points=PackedVector2Array([a,a+Vector2(0,7),a.lerp(b,.4)+Vector2(0,9),b+Vector2(0,7),b])
  elif route.source!="" or route.destination!="":
   var side:String="source" if route.source!="" else "destination";var port:String=route[side];var a:Vector2=game.vec(sockets[line+"_"+side][port]);points=PackedVector2Array([a,a+Vector2(1,8),a+Vector2(5,12)])
  if points.size()>1:
   draw_polyline(points,Color("182326"),3.,false);draw_polyline(points,Color("596366"),1.,false)
