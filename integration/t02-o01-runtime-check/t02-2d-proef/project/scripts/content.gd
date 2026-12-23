extends RefCounted
const BUNDLED: String="res://content/campaign.json"
static var error: String=""
const SYSTEM_FACTS: Array[String]=["relay17_scanned","borrowed_role","remote_access","evidence_copy","evidence_sold","evidence_reported"]

static func load_bundle() -> Dictionary:
	error=""
	var path: String=BUNDLED
	if not OS.has_feature("web"):
		var external: String=OS.get_executable_path().get_base_dir().path_join("content/campaign.json")
		if FileAccess.file_exists(external): path=external
	var parser:=JSON.new()
	var parsed: Variant=null
	if parser.parse(FileAccess.get_file_as_string(path))==OK:parsed=parser.data
	if validate(parsed): return parsed
	error="Inhoud geweigerd: "+path+" / "+error
	# Native external edits must not destroy the bundled, known content.
	if path!=BUNDLED:
		var diagnostic: String=error
		var fallback: Variant=JSON.parse_string(FileAccess.get_file_as_string(BUNDLED))
		if validate(fallback): error=diagnostic+". Ingebouwde bundel actief.";return fallback
	return {}

static func validate(v: Variant) -> bool:
	if not v is Dictionary: error="Geen JSON-object";return false
	for k in ["schema","bundle_id","version","contacts","jobs","files","endings","events","conversations"]:
		if not v.has(k): error="Ontbrekend veld "+k;return false
	if v.schema!=1: error="Niet-ondersteund schema";return false
	if not v.contacts is Dictionary or not v.jobs is Array or not v.files is Dictionary or not v.endings is Dictionary: error="Onjuist veldtype";return false
	for c in v.contacts:
		if not v.contacts[c] is Dictionary or not v.contacts[c].get("name") is String or not v.contacts[c].get("greeting") is String: error="Contact onvolledig: "+c;return false
	var ids: Array=[]
	for j in v.jobs:
		if not j is Dictionary: error="Geen opdrachtobject";return false
		for k in ["id","title","contact","source","destination","route","duration","pay","kind","encrypted","body"]:
			if not j.has(k): error="Opdracht mist "+k;return false
		if not j.id is String or ids.has(j.id): error="Dubbele/ongeldige opdracht-ID";return false
		ids.append(j.id)
		if not v.contacts.has(j.contact): error="Onbekend contact "+str(j.contact);return false
		if j.route not in ["A","B"] or j.source not in ["KESTREL","MIRA","S12","RELAY17","EARTH"] or j.destination not in ["KESTREL","MIRA","S12","RELAY17","EARTH"]: error="Onbekende poort of route";return false
		if not (j.duration is float or j.duration is int) or not is_finite(float(j.duration)) or float(j.duration)<1: error="Ongeldige duur";return false
		if not (j.pay is float or j.pay is int) or not is_finite(float(j.pay)) or float(j.pay)<0 or float(j.pay)>10000: error="Ongeldige beloning";return false
		if not j.encrypted is bool or not j.body is String: error="Ongeldig tekst-/encryptieveld";return false
		if not j.get("repeatable") is bool:error="Ontbrekend repeatable-veld";return false
		if not (j.get("unlock_after_receipts") is int or j.get("unlock_after_receipts") is float) or float(j.unlock_after_receipts)<0 or float(j.unlock_after_receipts)>100:error="Ongeldige netwerkdrempel";return false
		if j.encrypted:
			if not j.get("ciphertext") is String or not j.get("iv") is String or not j.get("plain_hash") is String:error="Onvolledige encryptievelden";return false
			var cipher: PackedByteArray=Marshalls.base64_to_raw(j.ciphertext)
			if cipher.is_empty() or cipher.size()%16!=0 or j.iv.length()!=32 or j.plain_hash.length()!=64:error="Ongeldig encryptiepakket";return false
		for key in j:
			if key in ["script","effect","eval","command"]: error="Uitvoerbare inhoud niet toegestaan";return false
	for f in v.files:
		if not f is String or not v.files[f] is String: error="Ongeldig tekstbestand";return false
	if not v.conversations is Dictionary: error="Ongeldige gesprekken";return false
	for contact in v.conversations:
		if not v.contacts.has(contact) or not v.conversations[contact] is Dictionary: error="Onbekende gesprekscontact";return false
		for topic in v.conversations[contact]:
			var node: Variant=v.conversations[contact][topic]
			if not node is Dictionary or not node.get("text") is String or not node.get("requires") is Array: error="Ongeldige gespreksknoop";return false
			for f in node.requires:
				if not f is String: error="Ongeldige gespreksvoorwaarde";return false
	if not v.events is Array: error="events moet een lijst zijn";return false
	var event_ids: Array=[]
	for event in v.events:
		if not event is Dictionary or not event.get("id") is String or event_ids.has(event.id): error="Ongeldige/dubbele event-ID";return false
		event_ids.append(event.id)
		if not event.get("requires") is Array or not event.get("effects") is Array or not event.get("trigger") is Dictionary: error="Onvolledig event "+event.id;return false
		for requirement in event.requires:
			if not requirement is String: error="Ongeldige factvoorwaarde";return false
		var trigger: Dictionary=event.trigger
		if trigger.get("kind") not in ["read_file","talk","delivered"] or not trigger.get("target") is String: error="Onbekende trigger";return false
		if trigger.kind=="read_file" and not v.files.has(trigger.target): error="Ontbrekend triggerbestand";return false
		if trigger.kind=="talk":
			var parts: PackedStringArray=trigger.target.split(".")
			if not v.contacts.has(parts[0]): error="Ontbrekend triggercontact";return false
			if parts.size()>1 and not v.conversations.get(parts[0],{}).has(parts[1]): error="Ontbrekend gespreksonderwerp";return false
		if trigger.kind=="delivered" and not ids.has(trigger.target): error="Ontbrekende triggeropdracht";return false
		for effect in event.effects:
			if not effect is Dictionary or effect.get("type")!="fact" or not effect.get("id") is String: error="Onbekend effecttype; alleen fact toegestaan";return false
	# Finite monotone fact closure: catches typoed and circular story-only prerequisites.
	var reachable: Array=SYSTEM_FACTS.duplicate()
	for iteration in range(v.events.size()+1):
		for event in v.events:
			var ready: bool=true
			for requirement in event.requires:
				if not reachable.has(requirement):ready=false
			if ready:
				for effect in event.effects:
					if not reachable.has(effect.id):reachable.append(effect.id)
	for event in v.events:
		for requirement in event.requires:
			if not reachable.has(requirement):error="Onbereikbare verhaalvoorwaarde "+requirement;return false
	for contact in v.conversations:
		for topic in v.conversations[contact]:
			for requirement in v.conversations[contact][topic].requires:
				if not reachable.has(requirement):error="Onbereikbaar gesprek "+contact+"."+topic;return false
	for id in ["earth_arrival","atmospheric_loss","life_support_loss","descent_system_loss","braking_loss"]:
		if not v.endings.get(id) is String: error="Ontbrekende eindtekst "+id;return false
	return true
