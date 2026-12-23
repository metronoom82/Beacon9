extends RefCounted
## Sandboxed fictional filesystem. Never reads/writes host paths or executes code.
const BUILTINS: Array[String]=["pwd","ls","cd","echo","grep","diff","cp","mv","rm","mkdir","touch","apply"]

static func resolve(path: String,cwd: String) -> String:
	if path=="~":path="/home/operator"
	elif path.begins_with("~/"):path="/home/operator/"+path.substr(2)
	if not path.begins_with("/"):path=cwd+"/"+path
	var parts: Array[String]=[]
	for part in path.split("/",false):
		if part==".":continue
		if part=="..":
			if not parts.is_empty():parts.pop_back()
		else:parts.append(part)
	return "/"+"/".join(parts)

static func tokenize(raw: String) -> Dictionary:
	var words: Array[String]=[];var word: String="";var quote: String="";var escaped: bool=false
	for c in raw:
		if escaped:word+=c;escaped=false;continue
		if c=="\\":escaped=true;continue
		if quote!="":
			if c==quote:quote=""
			else:word+=c
			continue
		if c in ["\"","'"]:quote=c;continue
		if c in [" ","\t"]:
			if word!="":words.append(word);word=""
		elif c in ["|",">"]:
			if word!="":words.append(word);word=""
			words.append(c)
		else:word+=c
	if quote!="" or escaped:return {"ok":false,"error":"Niet-afgesloten quote/escape"}
	if word!="":words.append(word)
	return {"ok":true,"words":words}

static func files(model: RefCounted) -> Dictionary:
	var all: Dictionary=model.content.files.duplicate()
	all.merge(model.s.vfs,true)
	all["/sys/status.txt"]=model.status()
	all["/var/log/events.txt"]="\n".join(model.s.log)
	all["/var/log/ledger.json"]=JSON.stringify(model.s.ledger,"  ")
	return all

static func read(path: String,model: RefCounted) -> String:
	path=resolve(path,model.s.cwd)
	var all: Dictionary=files(model)
	if not all.has(path):return "ERR / Bestand ontbreekt: "+path
	model.process_event("read_file",path)
	return all[path]

static func write(path: String,text: String,model: RefCounted) -> String:
	path=resolve(path,model.s.cwd)
	if not path.begins_with("/home/operator/"):return "READ ONLY / alleen /home/operator is schrijfbaar"
	if text.to_utf8_buffer().size()>262144:return "Bestand te groot (256 KiB grens)"
	if not model.s.vfs.has(path) and model.s.vfs.size()>=64:return "Lokale map vol (64 bestanden)"
	if not model.s.dirs.has(path.get_base_dir()):return "Bovenliggende virtuele map ontbreekt; mkdir"
	model.s.vfs[path]=text
	return ""

static func execute(raw: String,model: RefCounted) -> String:
	var parsed: Dictionary=tokenize(raw)
	if not parsed.ok:return parsed.error
	var words: Array=parsed.words
	var redirect: String="";var append: bool=false
	if words.has(">"):
		var at: int=words.find(">")
		if at+1<words.size() and words[at+1]==">":append=true
		var index: int=at+2 if append else at+1
		if index!=words.size()-1:return "Ongeldige redirect: > PAD of >> PAD"
		redirect=resolve(words[index],model.s.cwd);words=words.slice(0,at)
	var chunks: Array=[];var current: Array=[]
	for word in words:
		if word=="|":
			if current.is_empty():return "Lege pipe-opdracht"
			chunks.append(current);current=[]
		else:current.append(word)
	if current.is_empty():return "Geen opdracht"
	chunks.append(current)
	if chunks.size()>8:return "Maximaal acht pipe-stappen"
	var output: String=""
	for chunk in chunks:
		output=run(chunk,output,model)
		if output.begins_with("ERR /") or output.begins_with("READ ONLY"):return output
	if redirect!="":
		if append and model.s.vfs.has(redirect):output=model.s.vfs[redirect]+output
		var error: String=write(redirect,output,model)
		return error if error!="" else "Geschreven: "+redirect
	return output

static func run(a: Array,stdin: String,model: RefCounted) -> String:
	var arg: String=a[1] if a.size()>1 else ""
	match a[0]:
		"pwd":return model.s.cwd
		"echo":return " ".join(a.slice(1))+"\n"
		"ls":
			var path: String=resolve(arg if arg!="" else ".",model.s.cwd)
			var out: Array[String]=[]
			for f in files(model):
				if f.get_base_dir()==path:out.append(f.get_file())
			for dir in model.s.dirs:
				if dir!=path and dir.get_base_dir()==path:out.append(dir.get_file()+"/")
			out.sort();return "\n".join(out)
		"cd":
			var path: String=resolve(arg if arg!="" else "~",model.s.cwd)
			if not model.s.dirs.has(path):return "ERR / Map ontbreekt"
			model.s.cwd=path;return path
		"cat":
			if a.size()==1:return stdin
			var out: String=""
			for path in a.slice(1):out+=read(path,model)+"\n"
			return out
		"grep":
			if a.size()<2:return "ERR / grep [-i] PATROON [BESTAND]"
			var ignore: bool=arg=="-i";var pattern_index: int=2 if ignore else 1
			if a.size()<=pattern_index:return "ERR / Patroon ontbreekt"
			var pattern: String=a[pattern_index];var source: String=stdin
			if a.size()>pattern_index+1:source=read(a[pattern_index+1],model)
			if source.begins_with("ERR /"):return source
			var out: Array[String]=[]
			for line in source.split("\n"):
				if (line.to_lower().contains(pattern.to_lower()) if ignore else line.contains(pattern)):out.append(line)
			return "\n".join(out)
		"diff":
			if a.size()!=3:return "ERR / diff BESTAND1 BESTAND2"
			var left: String=read(a[1],model);var right: String=read(a[2],model)
			if left.begins_with("ERR /"):return left
			if right.begins_with("ERR /"):return right
			if left==right:return "Geen tekstverschil. Dit bewijst geen eerlijke afzender."
			return "--- "+a[1]+"\n"+left+"\n+++ "+a[2]+"\n"+right
		"mkdir":
			var path: String=resolve(arg,model.s.cwd)
			if not path.begins_with("/home/operator/") or not model.s.dirs.has(path.get_base_dir()):return "READ ONLY / of bovenliggende map ontbreekt"
			if not model.s.dirs.has(path):model.s.dirs.append(path)
			return "Map gereed: "+path
		"touch":
			if arg=="":return "ERR / touch PAD"
			var path: String=resolve(arg,model.s.cwd)
			if files(model).has(path):return "Bestand bestaat al"
			return write(path,"",model)
		"cp","mv":
			if a.size()!=3:return "ERR / cp|mv BRON DOEL"
			var source: String=read(a[1],model)
			if source.begins_with("ERR /"):return source
			var src: String=resolve(a[1],model.s.cwd)
			if a[0]=="mv" and not src.begins_with("/home/operator/"):return "READ ONLY / bron niet verplaatsbaar; cp mag"
			var error: String=write(a[2],source,model)
			if error!="":return error
			if a[0]=="mv":model.s.vfs.erase(src)
			return "Bestand gekopieerd. Kopie is geen nieuwe onafhankelijke bron."
		"rm":
			var path: String=resolve(arg,model.s.cwd)
			if not model.s.vfs.has(path):return "READ ONLY / geen verwijderbaar eigen bestand"
			model.s.vfs.erase(path);return "Eigen bestand verwijderd"
		"apply":
			var source: String=read(arg,model)
			if source.begins_with("ERR /"):return source
			var config: Dictionary={}
			for row in source.split("\n"):
				row=row.strip_edges()
				if row=="" or row.begins_with("#"):continue
				var pair: PackedStringArray=row.split("=",true,1)
				if pair.size()!=2 or pair[0] not in ["clock","cooling"] or not pair[1].is_valid_float():return "ERR / Profiel: alleen clock=GETAL en cooling=GETAL"
				var value: float=pair[1].to_float()
				if not is_finite(value) or (pair[0]=="clock" and (value<0.5 or value>3)) or (pair[0]=="cooling" and (value<0 or value>1)):return "ERR / Profielwaarde buiten bereik"
				config[pair[0]]=value
			for key in config:model.s[key]=config[key]
			return model.journal("Profiel toegepast uit "+resolve(arg,model.s.cwd)+". Warmte en schade volgen werkelijk gedrag.")
	# Existing game commands can feed a pipe or redirect; never an OS process.
	return model.command_core(" ".join(a))
