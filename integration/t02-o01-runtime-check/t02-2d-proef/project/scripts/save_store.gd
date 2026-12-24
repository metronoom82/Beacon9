extends RefCounted
## Two independent checksum-protected generations. A failed write never deletes the other.
var error: String=""
var base: String="user://beacon9"

func write(model: RefCounted, player: Dictionary={}) -> bool:
	error=""
	var generation: int=0
	for suffix in [".a.json",".b.json"]:
		var old: Dictionary=read_generation(base+suffix)
		generation=maxi(generation,int(old.get("generation",0)))
	generation+=1
	var payload: String=JSON.stringify({"state":model.s,"player":player,"content_version":model.content.version},"",true,true)
	var envelope: Dictionary={"format":1,"generation":generation,"payload":payload,"sha256":payload.sha256_text()}
	var dest: String=base+(".a.json" if generation%2 else ".b.json")
	var temp: String=dest+".tmp"
	var f: FileAccess=FileAccess.open(temp,FileAccess.WRITE)
	if f==null: error="Kan tijdelijke save niet openen";return false
	f.store_string(JSON.stringify(envelope));f.flush();f.close()
	if read_generation(temp).is_empty(): error="Savevalidatie mislukt";return false
	# Same filesystem rename; other generation remains intact if replacement fails.
	var result: int=DirAccess.rename_absolute(temp,dest)
	if result!=OK:
		error="Save niet geactiveerd: "+str(result);return false
	return true

func read_generation(path: String) -> Dictionary:
	if not FileAccess.file_exists(path): return {}
	if FileAccess.get_file_as_bytes(path).size()>8*1024*1024:return {}
	var text: String=FileAccess.get_file_as_string(path)
	var parser:=JSON.new()
	if parser.parse(text)!=OK: return {}
	var value: Variant=parser.data
	if not value is Dictionary or value.get("format")!=1 or not value.get("payload") is String: return {}
	if not value.get("generation") is float and not value.get("generation") is int: return {}
	if int(value.generation)<1 or value.get("sha256")!=value.payload.sha256_text(): return {}
	var data_parser:=JSON.new()
	if data_parser.parse(value.payload)!=OK: return {}
	var data: Variant=data_parser.data
	if not data is Dictionary or not data.has("state") or not data.get("player") is Dictionary: return {}
	for key in ["x","y","z","yaw","pitch"]:
		if data.player.has(key) and (not (data.player[key] is int or data.player[key] is float) or not is_finite(float(data.player[key]))):return {}
	if data.player.has("seated") and not data.player.seated is bool:return {}
	value["data"]=data
	return value

func load_into(model: RefCounted) -> Dictionary:
	error=""
	var candidates: Array=[]
	for suffix in [".a.json",".b.json"]:
		var candidate: Dictionary=read_generation(base+suffix)
		if not candidate.is_empty(): candidates.append(candidate)
	candidates.sort_custom(func(a: Dictionary,b: Dictionary)->bool:return int(a.generation)>int(b.generation))
	for c in candidates:
		if model.valid_state(c.data.state):
			model.s=c.data.state
			return {"ok":true,"player":c.data.player,"generation":c.generation}
	error="Geen geldige ondersteunde save. Bestaande bestanden zijn niet verwijderd."
	return {"ok":false}

func export_text(model: RefCounted,player: Dictionary) -> String:
	var payload: String=JSON.stringify({"state":model.s,"player":player,"content_version":model.content.version},"",true,true)
	return JSON.stringify({"format":1,"generation":1,"payload":payload,"sha256":payload.sha256_text()})

func import_text(text: String,model: RefCounted) -> bool:
	if text.to_utf8_buffer().size()>8*1024*1024:error="Import groter dan 8 MiB geweigerd";return false
	var temp: String=base+".import.tmp"
	var f:=FileAccess.open(temp,FileAccess.WRITE)
	if f==null:error="Importbestand niet schrijfbaar";return false
	f.store_string(text);f.close()
	var envelope: Dictionary=read_generation(temp)
	DirAccess.remove_absolute(temp)
	if envelope.is_empty() or not model.valid_state(envelope.data.state):error="Import ongeldig/incompatibel; bestaande saves behouden";return false
	var previous: Dictionary=model.s
	model.s=envelope.data.state
	var ok: bool=write(model,envelope.data.player)
	model.s=previous
	return ok
