extends SceneTree
var entries:Array[String]=[]
func walk(root:String,path:String)->void:
 for file:String in DirAccess.get_files_at(path):
  if file.ends_with(".uid") or file.ends_with(".import"):continue
  entries.append(path.path_join(file))
 for dir:String in DirAccess.get_directories_at(path):
  if dir.begins_with(".") or dir=="tests":continue
  walk(root,path.path_join(dir))
func _initialize()->void:
 var args:PackedStringArray=OS.get_cmdline_user_args()
 if args.size()!=2:quit(2);return
 walk(args[0],args[0]);var pack:=PCKPacker.new();var code:Error=pack.pck_start(args[1])
 if code!=OK:quit(3);return
 for entry:String in entries:
  code=pack.add_file("res://"+entry.trim_prefix(args[0]+"/"),entry)
  if code!=OK:quit(4);return
 var cache:String=args[1]+".classes.cfg"
 var file:=FileAccess.open(cache,FileAccess.WRITE);file.store_string("list=Array[Dictionary]([])\n");file.close()
 code=pack.add_file("res://.godot/global_script_class_cache.cfg",cache)
 if code!=OK:quit(6);return
 code=pack.flush();print("T02_2D_PACK / ",entries.size()," files / ",code);quit(0 if code==OK else 5)
