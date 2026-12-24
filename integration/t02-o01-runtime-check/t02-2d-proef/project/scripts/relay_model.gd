extends RefCounted
## Deterministic, serializable gameplay. No wall-clock or offline progression.
const TASK_KEYS: Dictionary={"private_channel":"bc09317af2e548db098f124795a0b6ce"}
const Shell=preload("res://scripts/virtual_shell.gd")
const Content = preload("res://scripts/content.gd")
var content: Dictionary = {}
var s: Dictionary = {}
var last: String = ""
var context: String = "operator"
var schema_template: Dictionary = {}

func _init() -> void:
	content = Content.load_bundle()
	new_game()

func new_game() -> void:
	s = {"schema":1,"vfs":{},"cwd":"/home/operator","dirs":["/","/home","/home/operator","/manual","/contracts","/registry","/sys","/var","/var/log"],"time":0.0,"power_accrual":0.0,"tokens":120.0,"modules":{},"routes":{"A":{"source":"","destination":""},"B":{"source":"","destination":""}},"jobs":{},"ledger":[],"log":[],"notebook":"","assessment":{},"trust":{},"keys":[],"key_material":{},"facts":[],"stock":{"fuse":2,"coolant":1,"mre":4,"server":0},"clock":1.0,"cooling":1.0,"heat":24.0,"health":100.0,"capacity":1,"release":false,"admission":false,"transport":false,"dock":{"x":0.8,"y":-0.6,"lights":false,"distance":20.0,"approach":false,"clamp":false,"pressure":0.0,"pump":false,"hatch":false,"received":false},"eva":{"suit":false,"test":false,"tether":false,"inner":true,"outer":false,"pressure":101.0,"target":101.0,"bus":true,"cover":false,"repaired":false},"capsule":{"heatshield":true,"life":true,"chute":true,"booster":true},"flight":{"active":false,"altitude":120.0,"speed":0.8,"error":0.0,"deployed":false,"elapsed":0.0,"brake":false},"ending":"","departure_methods":{"release":"","admission":"","transport":""},"receipt_count":0,"supply_paid":false}
	for n in ["relay","radio","storage","dock","airlock"]: s.modules[n] = {"state":"STOPPED","remaining":0.0,"uptime":0.0}
	for c in content.get("contacts",{}): s.trust[c]=0
	for job in content.get("jobs",[]): s.jobs[job.id]={"state":"OFFERED" if job.unlock_after_receipts==0 else "LOCKED","progress":0.0,"paid":false,"generation":0}
	journal("Overdracht geaccepteerd. 120 tokens starttegoed. Geen offline kosten.")
	schema_template=s.duplicate(true)

func journal(text: String) -> String:
	last = text
	print("EVENT / "+text)
	s.log.append("[%07.1f] %s" % [float(s.time),text])
	if s.log.size()>250: s.log.pop_front()
	return text

func fact(id: String) -> void:
	if not s.facts.has(id): s.facts.append(id)

func transact(amount: float, reason: String) -> bool:
	if not is_finite(amount) or float(s.tokens)+amount < -0.00001: return false
	s.tokens=maxf(0.0,float(s.tokens)+amount)
	s.ledger.append({"t":s.time,"amount":amount,"reason":reason,"balance":s.tokens})
	return true

func online(n: String) -> bool:
	return s.modules.has(n) and s.modules[n].state=="RUNNING"

func tick(dt: float) -> void:
	if dt<=0 or not is_finite(dt) or not s.ending.is_empty(): return
	s.time+=dt
	for n in s.modules:
		var m: Dictionary=s.modules[n]
		if m.state=="BOOTING":
			m.remaining=maxf(0.0,float(m.remaining)-dt)
			if m.remaining<=0: m.state="RUNNING"; journal(n+" / RUNNING")
		elif m.state=="RUNNING": m.uptime+=dt
	if s.flight.active:
		tick_flight(dt)
		return
	var running: int=0
	for n in s.modules:
		if online(n): running+=1
	var target: float=24.0+float(running)*3.0*pow(float(s.clock),2.0)-float(s.cooling)*12.0
	if not s.eva.bus: target+=25
	if s.eva.repaired: target-=5
	s.heat=move_toward(float(s.heat),target,dt*1.2)
	if float(s.heat)>65.0 and online("relay"):
		s.modules.relay.state="FAULT"
		journal("THERMAL / relay geïsoleerd. Geen automatische reparatie; inspecteer koeling.")
	if float(s.heat)>75: s.health=maxf(0.0,float(s.health)-dt*0.4)
	if float(s.health)<25: s.modules.relay.state="FAULT"
	# Electricity is proportional to active equipment, negligible while idle/off.
	var cost: float=dt*float(running)*0.0008*pow(float(s.clock),2)
	if cost>0:
		s.power_accrual+=cost
		if float(s.power_accrual)>=1.0:
			var amount: float=minf(float(s.tokens),float(s.power_accrual))
			if amount>0:transact(-amount,"Gemeten apparatuurverbruik")
			s.power_accrual=0.0 # No escalating debt / idle-offline trap.
	for j in content.jobs:
		var st: Dictionary=s.jobs[j.id]
		if st.state=="LOCKED" and int(s.receipt_count)>=int(j.unlock_after_receipts):st.state="OFFERED";journal("Nieuwe aanvraag / "+j.title)
		if st.state!="ACTIVE": continue
		if not online("relay") or not online("storage"): continue
		var route: Dictionary=s.routes[j.route]
		if route.source!=j.source or route.destination!=j.destination: continue
		var busy: bool=false
		for previous in content.jobs:
			if previous.id==j.id: break
			if previous.route==j.route and s.jobs[previous.id].state=="ACTIVE" and s.routes[previous.route].source==previous.source and s.routes[previous.route].destination==previous.destination: busy=true
		if busy: continue
		st.progress=minf(1.0,float(st.progress)+dt*float(s.clock)*float(s.capacity)/float(j.duration))
		if st.progress>=1.0:
			st.state="DELIVERED"
			s.receipt_count+=1
			journal("EINDONTVANGST / %s bevestigt %s. claim %s" % [j.destination,j.id,j.id])
			process_event("delivered",j.id)
	var d: Dictionary=s.dock
	if d.approach and d.lights and absf(d.x)<=0.15 and absf(d.y)<=0.15 and online("dock"): d.distance=maxf(0.0,float(d.distance)-dt*1.5)
	d.pressure=move_toward(float(d.pressure),101.0 if d.pump and d.clamp else 0.0,dt*15)
	var e: Dictionary=s.eva
	e.pressure=move_toward(float(e.pressure),float(e.target),dt*18)

func job_by_id(id: String) -> Dictionary:
	for j in content.jobs:
		if j.id==id: return j
	return {}

func patch(line: String, side: String, port: String) -> String:
	if context!="servers": return journal("Patch fysiek bij de patchbay in de serverruimte.")
	if not s.routes.has(line) or side not in ["source","destination"]: return "ERR / ongeldige kabelpositie"
	if port not in ["","KESTREL","MIRA","S12","RELAY17","EARTH"]: return "ERR / onbekende poort"
	s.routes[line][side]=port
	return journal("PATCH / %s %s → %s" % [line,side,port if port!="" else "LOS"])

func status() -> String:
	return "BEACON 9 / ORISON HV\nT+ %.1fs   TOKENS %.2f\nRELAY %.1f°C / conditie %.0f%% / clock %.2f / koeling %.2f\nLOKAAL: %s\n%s\nVertrek: contract %s / toelating %s / transport %s\nVoorraad %s" % [s.time,s.tokens,s.heat,s.health,s.clock,s.cooling,context,vm_status(),yes(s.release),yes(s.admission),yes(s.transport),str(s.stock)]

func yes(v: bool) -> String: return "OK" if v else "ONTBREEKT"

func vm_status() -> String:
	var out: String=""
	for n in s.modules: out+="%-9s %-9s uptime %.1fs\n" % [n,s.modules[n].state,s.modules[n].uptime]
	return out

func jobs_text() -> String:
	var out: String="ID / STATUS / % / TOKENS / ROUTE\n"
	for j in content.jobs:
		var st: Dictionary=s.jobs[j.id]
		if st.state=="LOCKED":continue
		out+="%s / %s / %.0f%% / %d / %s %s>%s\n" % [j.id,st.state,st.progress*100,j.pay,j.route,j.source,j.destination]
	return out+"\naccept ID / claim ID / renew ID (herhaalcontract na afrekening)"

func command(raw: String) -> String:
	if raw.length()>8192:return "Opdracht te lang"
	var first: String=raw.strip_edges().get_slice(" ",0)
	if first in Shell.BUILTINS or first=="cat" or raw.contains("|") or raw.contains(">"):
		return Shell.execute(raw,self)
	return command_core(raw)

func command_core(raw: String) -> String:
	var a: PackedStringArray=raw.strip_edges().split(" ",false)
	if a.is_empty(): return ""
	var arg: String=a[1] if a.size()>1 else ""
	match a[0]:
		"help": return "ORISON OS / geen echte shell\nhelp, status, system start, vm status, vm reboot NAAM\nfiles, cat PAD, jobs, accept ID, claim ID, renew ID\ncontacts, talk NAAM, assess NAAM TEKST, note TEKST, notebook\npatch status, config, set clock GETAL, set cooling GETAL\nbuy fuse|coolant|mre|server|release|admission|transport\nrepair relay|cooling (lokaal), return status\naccess, inspect ID, request-key ID, decrypt ID\nscan relay17, spoof ledger, exploit relay17\nevidence copy, report evidence, sell evidence\n\nBestanden: pwd, ls, cd, cat, grep [-i], diff, echo, mkdir, touch, cp, mv, rm\nCombineer met |, >, >>. edit PAD opent een echte teksteditor.\ncp /manual/default-relay.conf relay.conf; edit relay.conf; apply relay.conf\n(Elke opdracht apart invoeren; geen externe shell.)\nledger toont betalingen; cancel ID annuleert een actieve job.\nSaves en instellingen: Escape. F2 terminal; F8 lopen."
		"status": return status()
		"system":
			if arg!="start": return "Gebruik system start"
			for n in s.modules:
				if s.modules[n].state=="STOPPED": s.modules[n].state="BOOTING";s.modules[n].remaining=2.0+float(n.length())*0.13
			return journal("Centrale start. Modules starten onafhankelijk; FAULT blijft geïsoleerd.")
		"vm":
			if arg=="status": return vm_status()
			if arg=="reboot" and a.size()==3 and s.modules.has(a[2]):
				if a[2]=="relay" and (float(s.heat)>60 or float(s.health)<25): return "REBOOT geblokkeerd: eerst schade/temperatuur herstellen."
				s.modules[a[2]].state="BOOTING";s.modules[a[2]].remaining=2.5
				return journal("Gerichte reboot "+a[2]+"; overige modules blijven draaien.")
			return "vm status / vm reboot relay|radio|storage|dock|airlock"
		"files": return "\n".join(content.files.keys())
		"cat":
			if content.files.has(arg):
				process_event("read_file",arg)
				return content.files[arg]
			return "Bestand ontbreekt. files toont alle paden."
		"jobs": return jobs_text()
		"accept":
			if not s.jobs.has(arg): return "Onbekende opdracht"
			if s.jobs[arg].state!="OFFERED": return "Opdracht niet beschikbaar/al aangenomen of afgehandeld"
			var active: int=0
			for id in s.jobs:
				if s.jobs[id].state=="ACTIVE":active+=1
			if active>=3:return "Maximaal drie overlappende opdrachten. Eerst afronden of cancel ID. Geen verplichte beurtwisseling."
			s.jobs[arg].state="ACTIVE"
			return journal("Aangenomen: "+arg+". Verbind de vermelde eindpunten fysiek in SERVERS.")
		"claim":
			if not s.jobs.has(arg) or s.jobs[arg].state!="DELIVERED" or s.jobs[arg].paid: return "Geen onafgerekende eindontvangst voor deze ID."
			var j: Dictionary=job_by_id(arg)
			s.jobs[arg].paid=true;s.jobs[arg].state="PAID"
			transact(float(j.pay),"Job "+arg+" #"+str(s.jobs[arg].generation))
			s.trust[j.contact]+=1
			return journal("Afgerekend %s / +%d tokens. Eénmalig." % [arg,j.pay])
		"renew":
			if not s.jobs.has(arg) or s.jobs[arg].state!="PAID": return "Eerst de huidige opdracht afrekenen."
			if not job_by_id(arg).repeatable: return "Dit is een unieke gebeurtenis, geen herhaalbare beloning."
			var gen: int=int(s.jobs[arg].generation)+1
			s.jobs[arg]={"state":"OFFERED","progress":0.0,"paid":false,"generation":gen}
			return journal("Nieuw contractverzoek beschikbaar: "+arg)
		"cancel":
			if not s.jobs.has(arg) or s.jobs[arg].state!="ACTIVE":return "Geen actieve opdracht met deze ID"
			s.jobs[arg].state="OFFERED";s.jobs[arg].progress=0.0
			return journal("Opdracht geannuleerd; gedeeltelijke buffer vrijgegeven zonder uitbetaling.")
		"patch": return JSON.stringify(s.routes,"  ")+"\nWijzig kabels lokaal in SERVERS." if arg=="status" else "patch status"
		"config": return "clock %.2f / cooling %.2f / capaciteit %d / grens 65°C isolatie, >75°C schade\nMeer clock verhoogt opbrengstsnelheid én warmte/stroom. Vrij aanpassen, geen verborgen straf." % [s.clock,s.cooling,s.capacity]
		"set":
			if a.size()!=3 or not a[2].is_valid_float(): return "set clock 0.5..3 / set cooling 0..1"
			var v: float=a[2].to_float()
			if not is_finite(v): return "Ongeldige waarde"
			if arg=="clock" and v>=0.5 and v<=3: s.clock=v
			elif arg=="cooling" and v>=0 and v<=1: s.cooling=v
			else: return "Buiten bereik of onbekende parameter"
			return journal("CONFIG / "+arg+" = "+str(v))
		"buy": return purchase(arg)
		"repair":
			if arg=="relay":
				if context!="servers": return "Vervang de zekering lokaal in SERVERS."
				if s.stock.fuse<1: return "Geen zekering; buy fuse"
				if float(s.clock)>1.0 or float(s.heat)>55: return "Eerst belasting omlaag en afkoelen; geen zekering onder onveilige belasting plaatsen."
				s.stock.fuse-=1;s.health=100.0
				return journal("Relayzekering vervangen. Start de module gericht opnieuw.")
			if arg=="cooling":
				if context!="technique": return "Koelmiddel lokaal in TECHNIEK vervangen."
				if s.stock.coolant<1: return "Geen koelmiddel; buy coolant"
				s.stock.coolant-=1;s.cooling=1.0
				return journal("Koelkring onderhouden en op nominale instelling gezet.")
			return "repair relay / repair cooling"
		"contacts":
			var out: String=""
			for c in content.contacts: out+="%s / %s / hun vertrouwen in jou %d\nJouw eigen notitie: %s\n" % [c,content.contacts[c].name,s.trust[c],s.assessment.get(c,"onbekend")]
			return out
		"talk":
			if not content.contacts.has(arg): return "Onbekend contact; contacts"
			if a.size()>2:
				var topic: String=a[2]
				if not content.conversations.get(arg,{}).has(topic): return "Onbekend onderwerp"
				var node: Dictionary=content.conversations[arg][topic]
				for f in node.requires:
					if not s.facts.has(f): return "Dit gesprek heeft nog geen context."
				process_event("talk",arg+"."+topic)
				return content.contacts[arg].name+": "+node.text
			process_event("talk",arg)
			return content.contacts[arg].name+": "+content.contacts[arg].greeting+"\nOnderwerpen: "+" | ".join(content.conversations.get(arg,{}).keys())
		"assess":
			if a.size()<3 or not s.trust.has(arg): return "assess NAAM jouw eigen beoordeling"
			s.assessment[arg]=" ".join(a.slice(2))
			return "Eigen beoordeling genoteerd. Geen automatische waarheidscontrole."
		"note":
			s.notebook+=" ".join(a.slice(1))+"\n"
			return "Genoteerd."
		"ledger": return JSON.stringify(s.ledger,"  ")+"\nNog niet gefactureerd apparaatverbruik: %.3f" % s.power_accrual
		"notebook": return s.notebook if not s.notebook.is_empty() else "Leeg. note TEKST schrijft een eigen aantekening."
		"negotiate":
			if arg not in ["release","admission","transport"]: return "negotiate release|admission|transport"
			if s[arg]: return "Deze voorwaarde is al geldig voldaan."
			if arg=="release":
				if int(s.receipt_count)<6 or not s.facts.has("evidence_reported"): return "Contractdesk: zes aantoonbare eindontvangsten en een onderbouwd correctierapport vereist voor schikking. Kopen blijft mogelijk."
				s.release=true;s.departure_methods.release="contractuele schikking"
			elif arg=="admission":
				if int(s.trust.kestrel)<5: return "KESTREL sponsort nog niet: vertrouwen 5 nodig. Kopen blijft mogelijk."
				s.admission=true;s.departure_methods.admission="geldige sponsortoelating KESTREL"
			else:
				if int(s.trust.s12)<4 or not s.dock.received or s.stock.server<1: return "S-12: vertrouwen 4, afgehandelde levering en één ongeplaatste servermodule als ruil nodig. Kopen blijft mogelijk."
				s.stock.server-=1;s.transport=true;s.departure_methods.transport="S-12 ruilovereenkomst"
			return journal("Alternatieve geldige vertrekvoorwaarde bevestigd: "+arg+" / "+s.departure_methods[arg])
		"return": return "Contract %s (360) / toelating %s (260) / transport %s (420).\nBij compleet: fysieke capsule bij DOCK voorbereiden." % [yes(s.release),yes(s.admission),yes(s.transport)]
		"access": return "Operator: routing, open relaybuffers, eigen administratie.\nGeen automatisch recht op privé-inhoud; E2E vereist echte sleutel.\nRELAY17 toegang: "+("verkregen" if s.facts.has("remote_access") else "niet verkregen")
		"inspect":
			var j: Dictionary=job_by_id(arg)
			if j.is_empty(): return "inspect JOB_ID"
			if j.encrypted: return j.body
			fact("read_"+arg)
			return j.body+"\nInhoud ingezien; privacy- en contractrechten staan los van technische toegang."
		"request-key":
			var j: Dictionary=job_by_id(arg)
			if j.is_empty() or not j.encrypted: return "Geen sleutelverzoek voor deze opdracht."
			if int(s.trust[j.contact])<2: return "Afzender weigert: eerst een betrouwbare werkrelatie opbouwen."
			if not TASK_KEYS.has(arg): return "Afzender heeft geen sleutel voor deze payload."
			if not s.keys.has(arg): s.keys.append(arg)
			s.key_material[arg]=TASK_KEYS[arg]
			return journal("Afzender gaf een taakgebonden decryptiesleutel met toestemming.")
		"decrypt":
			if not s.keys.has(arg): return "GEEN SLEUTEL / brede operatortoegang doorbreekt E2E niet."
			return decrypt_payload(arg)
		"scan":
			if arg!="relay17": return "scan relay17"
			fact("relay17_scanned")
			return "RELAY17 / oude onderhoudsinterface vertrouwt op rolheader + geldig werkordernummer. Requests worden gelogd."
		"spoof":
			if arg!="ledger" or not s.facts.has("relay17_scanned"): return "Eerst doel/context onderzoeken: scan relay17."
			fact("borrowed_role")
			return journal("Je gebruikt een verkregen onderhoudsrol buiten de verleende bedoeling. Dit wist de toegangslog niet.")
		"exploit":
			if arg!="relay17" or not s.facts.has("borrowed_role"): return "Ontbrekende toegangscontext. Geen magische hackknop."
			if not s.facts.has("remote_access"):
				fact("remote_access");transact(-minf(25.0,float(s.tokens)),"Traceerbaar onbevoegd onderhoudsverzoek");s.trust.vera-=1
			return journal("Toegang tot ontvangstregister verkregen. Onbevoegd verzoek staat met jouw endpoint in het log.")
		"evidence":
			if arg!="copy" or not s.facts.has("receipt_stages"): return "Nog onvoldoende herkomst om bruikbaar bewijs te kopiëren. Onderzoek het ontvangstverschil."
			fact("evidence_copy")
			return journal("Bewijspakket gekopieerd: bron-ID's + statusstadia. Geen privé-payload nodig.")
		"sell","report":
			if arg!="evidence" or not s.facts.has("evidence_copy"): return "Geen bruikbaar bewijspakket."
			if a[0]=="sell":
				if s.facts.has("evidence_sold"): return "Deze koper heeft deze informatie al."
				fact("evidence_sold");transact(180,"Bewijspakket verkocht");s.trust.ledger+=1;s.trust.mira-=1
				return journal("Ledger betaalt 180. Exclusiviteit geldt niet als je het ook deelt; geen oneindige verkoop.")
			if s.facts.has("evidence_reported"): return "Rapport al ontvangen."
			fact("evidence_reported");transact(55,"Onderbouwd correctieverzoek");s.trust.mira+=2
			return journal("Correctieverzoek ontvangen. 55 vergoeding; claims voortaan op precieze bevestiging beoordelen. Vertrek blijft drie voorwaarden.")
	return "Onbekend/onvolledig commando. help"

func decrypt_payload(id: String) -> String:
	var job: Dictionary=job_by_id(id)
	if job.is_empty() or not s.key_material.has(id):return "GEEN SLEUTEL"
	var key: PackedByteArray=str(s.key_material[id]).hex_decode()
	var iv: PackedByteArray=str(job.get("iv","")).hex_decode()
	var data: PackedByteArray=Marshalls.base64_to_raw(job.get("ciphertext",""))
	if key.size()!=16 or iv.size()!=16 or data.is_empty() or data.size()%16!=0:return "Ongeldig versleuteld pakket/sleutel."
	var aes:=AESContext.new()
	if aes.start(AESContext.MODE_CBC_DECRYPT,key,iv)!=OK:return "Sleutel niet bruikbaar."
	var plain: PackedByteArray=aes.update(data);aes.finish()
	var padding: int=plain[plain.size()-1]
	if padding<1 or padding>16 or padding>plain.size():return "Sleutel/payloadcontrole mislukt."
	for i in range(padding):
		if plain[plain.size()-1-i]!=padding:return "Sleutel/payloadcontrole mislukt."
	plain.resize(plain.size()-padding)
	var text: String=plain.get_string_from_utf8()
	if text.sha256_text()!=job.get("plain_hash",""):return "Sleutel/payloadcontrole mislukt."
	return "AES-payload met verkregen sleutel:\n"+text

func process_event(kind: String,target: String) -> void:
	for event in content.events:
		if s.facts.has("event."+event.id) or event.trigger.kind!=kind or event.trigger.target!=target: continue
		var allowed: bool=true
		for requirement in event.requires:
			if not s.facts.has(requirement): allowed=false
		if not allowed: continue
		fact("event."+event.id)
		for effect in event.effects:
			if effect.type=="fact": fact(effect.id)

func purchase(item: String) -> String:
	var prices: Dictionary={"fuse":28,"coolant":24,"mre":6,"server":210,"release":360,"admission":260,"transport":420}
	if not prices.has(item): return "buy "+" | ".join(prices.keys())
	if item in ["release","admission","transport"] and s[item]: return "Al voldaan. Geen dubbele kosten."
	if item=="server" and int(s.capacity)+int(s.stock.server)>=3: return "Rack maximaal uitgebreid."
	if not transact(-float(prices[item]),"Aankoop "+item): return "Onvoldoende tokens; normaal relaywerk blijft beschikbaar."
	if item in ["release","admission","transport"]: s[item]=true;s.departure_methods[item]="officieel betaald"
	elif item=="server": s.stock.server+=1
	else: s.stock[item]+=1
	return journal("Gekocht: %s / -%d tokens" % [item,prices[item]])

func hardware(action: String) -> String:
	var d: Dictionary=s.dock
	var e: Dictionary=s.eva
	if action.begins_with("dock_") or action=="cargo":
		if context!="dock": return journal("Lokale dockbediening vereist.")
	if action.begins_with("eva_"):
		if context!="outside" or not e.suit or not e.test or not e.tether or not e.outer: return journal("Buitenbediening vereist toegang via veilige EVA.")
	if action in ["suit","suit_test","tether","lock_inner","lock_outer","lock_vent","lock_fill"] and context!="eva": return journal("Lokale sluisbediening vereist.")
	if action in ["dock_x-","dock_x+","dock_y-","dock_y+"] and (d.approach or d.distance<20): return journal("Geleiding vergrendeld tijdens nadering; eerst veilig terugtrekken.")
	match action:
		"dock_x-": d.x=clampf(d.x-0.1,-2,2)
		"dock_x+": d.x=clampf(d.x+0.1,-2,2)
		"dock_y-": d.y=clampf(d.y-0.1,-2,2)
		"dock_y+": d.y=clampf(d.y+0.1,-2,2)
		"dock_lights":
			d.lights=not d.lights
			if not d.lights: d.approach=false
		"dock_retreat":
			if d.hatch or d.pressure>1 or d.clamp: return journal("Interlock: luik dicht, tunnel leeg en klemmen los.")
			d.approach=false;d.distance=20.0
		"dock_approach":
			if not online("dock") or not d.lights or absf(d.x)>0.15 or absf(d.y)>0.15: return journal("Interlock: dockmodule online, lichten aan, X/Y binnen ±0.15m.")
			d.approach=not d.approach
		"dock_clamp":
			if d.distance>0 or d.hatch or d.pressure>1: return journal("Interlock: contact nodig; luik dicht en tunnel leeg voor klemschakeling.")
			d.clamp=not d.clamp
		"dock_pump":
			if not d.clamp or d.hatch: return journal("Interlock: klemmen vast en luik dicht.")
			d.pump=not d.pump
		"dock_hatch":
			if not d.clamp or d.pressure<100: return journal("Interlock: geklemd en druk gelijk.")
			d.hatch=not d.hatch
		"cargo":
			if not d.hatch: return journal("Open eerst veilig het transferluik.")
			if d.received: return journal("Kist al ontvangen.")
			d.received=true;s.stock.fuse+=2;s.stock.coolant+=1
			transact(45,"S-12 ontvangst en afhandeling");return journal("S-12 ontvangen: 2 zekeringen, 1 koelmiddel en 45 afhandelvergoeding.")
		"suit":
			if e.tether or e.pressure<100: return journal("Eerst veilig binnen en lijn los.")
			e.suit=not e.suit;e.test=false
		"suit_test":
			if not e.suit: return journal("Eerst pak aantrekken.")
			e.test=true
		"tether":
			if not e.suit or not e.test or e.pressure<100: return journal("Getest pak en veilige binnenruimte vereist.")
			e.tether=not e.tether
		"lock_inner":
			if e.outer or e.pressure<100: return journal("Drukverschil of buitendeur open.")
			e.inner=not e.inner
		"lock_outer":
			if e.inner or e.pressure>1 or not e.suit or not e.test or not e.tether: return journal("Binnen dicht, vacuüm, getest pak en lijn vereist.")
			e.outer=not e.outer
		"lock_vent":
			if e.inner or e.outer or not e.suit or not e.test or not e.tether or not online("airlock"): return journal("Deuren dicht, online sluis en veilige EVA-uitrusting vereist.")
			e.target=0.0
		"lock_fill":
			if e.outer or not online("airlock"): return journal("Buitendeur dicht en sluis online.")
			e.target=101.0
		"eva_bus": e.bus=not e.bus
		"eva_cover":
			if e.bus: return journal("Eerst elektrische bus isoleren.")
			e.cover=not e.cover
		"eva_repair":
			if e.bus or not e.cover or not e.suit or not e.test or not e.tether or s.stock.coolant<1: return journal("Geïsoleerde bus, open paneel, EVA-uitrusting en koelmiddel vereist.")
			if not e.repaired: s.stock.coolant-=1;e.repaired=true;transact(90,"Buitenkoeling aantoonbaar hersteld")
		"install_server":
			if context!="servers" or s.stock.server<1: return journal("Servermodule en lokale racktoegang vereist. buy server")
			if int(s.capacity)>=3: return journal("Rack vol.")
			s.stock.server-=1;s.capacity+=1
			return journal("Servermodule fysiek geplaatst. Capaciteit "+str(s.capacity))
		"repair_relay": return command("repair relay")
		"repair_cooling": return command("repair cooling")
		_: return journal("Onbekende bediening")
	return journal("BEDIENING / "+action)

func launch() -> String:
	if not s.release or not s.admission or not s.transport: return journal("Vertrekvoorwaarden niet compleet. return status")
	if s.eva.suit or s.eva.outer or s.eva.pressure<100: return journal("Eerst EVA veilig afronden en pak opbergen.")
	s.flight={"active":true,"altitude":120.0,"speed":0.8,"error":0.0,"deployed":false,"elapsed":0.0,"brake":false}
	return journal("Vertrek bevestigd. A/D richtingsfout, E parachute <3km, Space booster <0.5km.")

func tick_flight(dt: float) -> void:
	var f: Dictionary=s.flight
	f.elapsed+=dt
	# Predictable entry, not random. Defaults allow a low-demand safe landing.
	if not s.capsule.life and f.elapsed>8: finish("life_support_loss");return
	if float(f.altitude)<70 and (not s.capsule.heatshield or absf(f.error)>1.0): finish("atmospheric_loss");return
	if f.deployed and s.capsule.chute: f.speed=move_toward(float(f.speed),0.045,dt*0.9)
	elif f.brake and s.capsule.booster and f.altitude<0.5: f.speed=move_toward(float(f.speed),0.008,dt*0.5)
	else: f.speed=move_toward(float(f.speed),1.4,dt*0.025)
	f.altitude=maxf(0.0,float(f.altitude)-float(f.speed)*dt)
	if f.altitude<=0:
		if float(f.speed)<=0.06: finish("earth_arrival")
		elif not s.capsule.chute and not f.deployed: finish("descent_system_loss")
		else: finish("braking_loss")

func finish(id: String) -> void:
	s.ending=id;s.flight.active=false
	journal("VLUCHT EINDE / "+id)

func same_shape(value: Variant, template: Variant) -> bool:
	if template is Dictionary:
		if not value is Dictionary: return false
		for key in template:
			if not value.has(key) or not same_shape(value[key],template[key]): return false
		return true
	if template is Array: return value is Array
	if template is bool: return value is bool
	if template is String: return value is String
	if template is float or template is int:
		return (value is float or value is int) and is_finite(float(value))
	return typeof(value)==typeof(template)

func valid_state(value: Variant) -> bool:
	if not same_shape(value,schema_template): return false
	var v: Dictionary=value
	if v.schema!=1 or float(v.tokens)<0 or float(v.time)<0: return false
	if float(v.clock)<0.5 or float(v.clock)>3 or float(v.cooling)<0 or float(v.cooling)>1: return false
	if float(v.health)<0 or float(v.health)>100 or int(v.capacity)<1 or int(v.capacity)>3: return false
	if v.ending!="" and not content.endings.has(v.ending): return false
	for n in s.modules:
		if v.modules[n].state not in ["STOPPED","BOOTING","RUNNING","FAULT"]: return false
		if float(v.modules[n].remaining)<0 or float(v.modules[n].uptime)<0: return false
	for line in ["A","B"]:
		for side in ["source","destination"]:
			if v.routes[line][side] not in ["","KESTREL","MIRA","S12","RELAY17","EARTH"]: return false
	for j in content.jobs:
		var st: Dictionary=v.jobs[j.id]
		if st.state not in ["LOCKED","OFFERED","ACTIVE","DELIVERED","PAID"]: return false
		if float(st.progress)<0 or float(st.progress)>1 or int(st.generation)<0: return false
		if st.paid!=(st.state=="PAID"): return false
		if st.state in ["PAID","DELIVERED"] and float(st.progress)<1: return false
	for item in ["fuse","coolant","mre","server"]:
		if float(v.stock[item])<0 or float(v.stock[item])!=floor(float(v.stock[item])): return false
	if v.vfs.size()>64 or v.dirs.size()>64 or not v.cwd is String or not v.dirs.has(v.cwd):return false
	for path in v.vfs:
		if not path is String or not path.begins_with("/home/operator/") or Shell.resolve(path,"/")!=path or not v.vfs[path] is String or v.vfs[path].to_utf8_buffer().size()>262144:return false
	for path in v.dirs:
		if not path is String or not path.begins_with("/") or Shell.resolve(path,"/")!=path:return false
	for row in v.ledger:
		if not row is Dictionary: return false
		for key in ["t","amount","balance"]:
			if not row.has(key) or not (row[key] is int or row[key] is float) or not is_finite(float(row[key])): return false
		if float(row.balance)<0 or not row.get("reason") is String: return false
	for text in v.log:
		if not text is String: return false
	for c in content.contacts:
		if not v.trust.has(c) or not (v.trust[c] is float or v.trust[c] is int): return false
	for key in v.assessment:
		if not content.contacts.has(key) or not v.assessment[key] is String: return false
	for key in v.key_material:
		if not key is String or not v.key_material[key] is String or not v.keys.has(key) or str(v.key_material[key]).length()!=32:return false
	for key in v.facts:
		if not key is String: return false
	for key in v.keys:
		if not key is String or job_by_id(key).is_empty(): return false
	if v.eva.outer and (v.eva.inner or float(v.eva.pressure)>1 or not v.eva.suit or not v.eva.test or not v.eva.tether): return false
	if float(v.eva.pressure)<0 or float(v.eva.pressure)>101 or float(v.dock.pressure)<0 or float(v.dock.pressure)>101: return false
	if v.dock.hatch and (not v.dock.clamp or float(v.dock.pressure)<100): return false
	if v.flight.active and (not v.release or not v.admission or not v.transport): return false
	return true
