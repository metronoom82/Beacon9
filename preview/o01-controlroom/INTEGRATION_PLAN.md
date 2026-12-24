# O-01 → T-02-pilot: niet-destructief integratieplan

- **Status:** `GATE0_PASS / GATE1_RASTER_TECHNICAL_PASS / GATE2_CONTRACT_PASS / GATE3_DISPOSABLE_RUNTIME_PASS / GATE4_REVIEW_OPEN / AUTHORITATIVE_RUNTIME_NOT_APPLIED`
- **Datum:** 2026-12-23
- **Besluit:** O-01 blijft een additieve, QA-only scèneproef naast de T-02 ↔ N-03 ↔ S-04 Godot-pilot. Gate 3 is uitgevoerd en geslaagd in `integration/t02-o01-runtime-check/`, een disposable kopie; de beschermde `integration/t02-pilot-workspace/` is niet gewijzigd. Er is geen spelerroute toegevoegd. Fysieke fit blijft `NOT_EVALUATED`, O-01-art blijft niet goedgekeurd en native target-performance is niet gecertificeerd. Gate 4 is daarom review/open, geen vrijgavepoort.

## 1. Geverifieerde doelruntime — en wat die verificatie niet bewijst

De actuele start- en statusdocumentatie wijst consistent naar:

- Geïsoleerde duurzame projectbron: `integration/t02-pilot-workspace/t02-2d-proef/project/project.godot`; dit is de gecontroleerde T-02-pilotkopie voor verdere gates.
- Hoofdscène: `painted.tscn`; script `painted.gd`, dat voortbouwt op `main.gd`.
- Engineprofiel: Godot 4.8, Compatibility renderer; canvas 720×540.
- Bestaande speelbare kamers: T-02 ↔ N-03 ↔ S-04. De huidige broncode laadt deze kamers via één room-host en behoudt zo hetzelfde `RelayModel`.
- Gedocumenteerde previewpoort: 8098. Poort 8090 blijft beschermd voor de oorspronkelijke game.
- De andere gevonden map `beacon9-project-control/game` bevat een Godot-project met versie `0.21.1-browser-fix`, maar de actuele startdocumentatie wijst dit niet aan als projectingang. Dit plan kiest die map dus niet.

De T-02-bron is uit de actuele Drive-catalogus gecontroleerd hersteld en staat als beperkte, duurzame bronkopie in `integration/t02-pilot-workspace/`; 63 opgenomen bronbestanden matchen de volledige bron-only-hersteluitpak, inclusief de 40 Godot-projectbestanden. Het meegeleverde `HERSTEL_RESULTAAT.json` rapporteert 4.215 geverifieerde leden uit pakketten 01 en 05. De read-only opdracht `python3 tools/beacon9.py status` slaagde met 11/11 checks.

Daarna is `python3 tools/beacon9.py build` alleen in `integration/t02-gate0-build-check/` uitgevoerd. De PCK van 5.415.060 bytes reproduceerde exact SHA-256 `52e70137ad00d27f66b910b2aa7565c5db950e85fafe5973e99ad17c6809fc89`; de post-build status slaagde opnieuw met 11/11 checks. Dit is een geïsoleerde PCK-build, geen native-performancecertificering of gameplaytest. Bewijs staat in `integration/t02-pilot-workspace/GATE0_SOURCE_VERIFICATION.json` en `integration/t02-gate0-build-check/GATE0_BUILD_VERIFICATION.json`.

## 2. Belangrijke verschillen tussen de slice en de doelruntime

De oorspronkelijke O-01 Canvas/JavaScript-slice is een aparte demo; daarnaast is nu een echte Godot-Web-runtime gebouwd in de disposable kopie `integration/t02-o01-runtime-check/`. De beschermde T-02-bron blijft de oorspronkelijke Godot-runtime en bevat geen O-01-integratie. De eerdere browserchecks van de JavaScript-slice zijn geen bewijs voor de Godot-runtime. Beide delen een 720×540-canvas, maar hun beweging en geometrie zijn niet uitwisselbaar:

- De beschermde T02-geometrie gebruikt spelersradius **9** en snelheid **130**.
- De oorspronkelijke O-01 JavaScript-slice noemt radius **10**, terwijl die eigen browser-runtime `PLAYER_RADIUS` **8** en snelheid **150** gebruikt.
- De disposable Gate-3-Godot-kopie test radius **9** en snelheid **130**. Dit is een hergebruikte digitale QA-baseline, geen definitieve O-01-spelermaat/-snelheid en geen fysieke maatgoedkeuring.
- O-01-posities zijn relatieve, onbemeten blockouteenheden. Er is geen fysieke schaalbrug of fitgoedkeuring.
- De O-01-layout definieert geen deur, ingang of uitgang. Er is dus nog geen goedgekeurde aansluiting op de T02/N03/S04-topologie.
- In de beschermde bronkopie kent `painted.gd` alleen de roomfiles en contexts voor T-02, N-03 en S-04; de scene-savevalidatie staat alleen die drie `room_id`s toe. De disposable Gate-3-kopie breidde de room-host en schema-3-savevalidatie voor O-01 uit, maar dat is nog niet naar de beschermde bron overgezet. O-01 blijft dus geen plug-in JSON-bestand en promotie vereist een expliciete integratiereview.
- In de beschermde bron heeft `RelayModel` relaylijnen A/B en jobs/ontvangsten; `patch()` is alleen toegestaan in context `servers` en de patchbediening blijft in S-04. De Gate-3-kopie houdt O-01 routevoorstellen, trim, connect, ACK en check-in in lokale demo-state; geen equivalente game-acties zijn toegevoegd.
- De beschermde spelmodel/save bevat nog geen IBM/HP/WINBOT-generatiestatus. De disposable Gate-3-kopie heeft die expliciete O-01-state in schema 3 getest; dit is nog geen productie-savepromotie.

Deze verschillen zijn ontwerp- en implementatiegates; ze zijn niet stilzwijgend door dit plan “opgelost”.

## 3. Scope die bij overdracht behouden blijft

- Er is hoogstens **één actief hoofdcomputerblok**: IBM PC/AT 5170 → HP Z800 → InWin WINBOT. Vervangen blijft uitgeschakeld totdat de huidige computer is uitgezet.
- AW3225QF is uitsluitend een optionele displayvariant bij WINBOT op diezelfde computer; geen vierde computer.
- OP-03 blijft een apart apparaat met plaatsing open. Geen extra OP-08-tafel.
- De brede `screen-housing-occlusion`-proxy uit de relatieve blockout is geen gevalideerde productie-occlusielaag; de Gate-3-Godot-art implementeert geen beoordeelde uitsparingen. De digitale audit rapporteert bij de startvariant route/primary/comms-vlakken van 2150/6188/2150 R²; in de WINBOT-variant overlapt route/primary 529,4 R² en is de primary/maskerproxy-overlap 10.856 R². Dit blijft zichtbaar/open en wordt niet automatisch opgelost.
- Exacte hardware-SKU’s, montage/service-clearances en fysieke fit blijven open; status `NOT_EVALUATED`.
- Alle huidige O-01 systeemwaarden en communicatie blijven lokaal. Geen netwerk-, station- of live-gameverbinding.
- Noch de oorspronkelijke O-01-slicebeelden, noch de huidige Gate-3-WebGL-captures zijn automatisch goedgekeurde definitieve art voor de beschermde, geschilderde Godot-pilot.

## 4. Aanbevolen architectuur — additief, geen tweede game-state

**Gebruik de bestaande room-host van `painted.gd` als eigenaar van speler, wereldsimulatie en save.** Dit is in Gate 3 toegepast in de disposable kopie: één host, één `RelayModel`, `painted.tscn` blijft de hoofdscène en de T-02/N-03/S-04-route is ongewijzigd. De beschermde bron is niet gepromoveerd of aangepast.

De volgende toevoegingen zijn nu alleen in `integration/t02-o01-runtime-check/` aanwezig:

1. O-01 room-configuratie/geometry met aparte loop-, collision-, zicht- en interactiedata; vier states voor IBM 5170, HP Z800, WINBOT en WINBOT+AW3225QF.
2. Lokale O-01-handlers en beeldschermen; route/trim/connect/ACK/check-in veranderen geen `RelayModel`-route, job, receipt, ledger of token.
3. Expliciete state-machine: één actieve hoofdcomputer, alleen vooruit vervangen nadat de unit uit staat; AW3225QF is alleen een WINBOT-displayvariant.
4. Schema-3 `rooms.O-01` en geometry-aware save/load-validatie in de disposable policy/store; oude schema’s blijven leesbaar en de suite gebruikt alleen geïsoleerde tijdelijke saves.
5. Een QA-only directe menu-entry en expliciete QA-terugkeer naar T-02. Er is geen spelergerichte deur, route of spawn-goedkeuring toegevoegd.

Dit is een technisch bewijs in een kopie, geen toestemming om de implementatie naar de beschermde bron over te zetten. De resterende Gate-4-besluiten zijn exacte SKU/fit, definitieve art/occlusie, native target-performance en of spelers ooit een fysieke route krijgen.

## 5. Gefaseerde uitvoering en acceptatiepoorten

### Gate 0 — duurzame bron en geïsoleerde build — PASS

- Herstel de exacte T02-pilotbron uit de geverifieerde overdracht naar een duurzame werkplek; vergelijk de manifest-/bronhashes. **PASS:** 63/63 opgenomen bronbestanden matchen de geverifieerde archiefrestore; 40 projectbestanden staan in de geïsoleerde bronkopie.
- Maak een disposable build/testkopie. De bestaande `build_preview.py` past canonical geometry toe en schrijft scène-/manifestbestanden; `test_t02_redesign.py` schrijft runtimebewijs. Voer die dus niet rechtstreeks uit op de enige bron- of cachekopie. **PASS:** de PCK-build liep alleen in `integration/t02-gate0-build-check/`; de duurzame bronkopie bleef ongewijzigd.
- Herhaal status en bouw vanaf die kopie. **PASS:** 11/11 read-only statuschecks vóór en na de build; gegenereerde PCK SHA-256 is exact gelijk aan de bekende baseline. Dit is geen gameplay- of native-performancecertificering.

### Gate 1 — leeg functioneel raster vóór art — TECHNICAL PASS / REVIEW REQUIRED

- O-01-preproductie is vastgelegd in `preview/o01-controlroom/preproduction/O01_PREPRODUCTION_GATE1_V0_1.md`; de reproduceerbare sidecar is `O01_FUNCTIONAL_RASTER_V0_1.json`.
- Radius 8/10 is voor de digitale test expliciet tegen de actuele T-02-radius **9** gezet. De browserbronwaarden zijn ongewijzigd; 9 is geen fysieke maatgoedkeuring.
- Exacte radius-9-cirkelbotsing en continue swept-path-clearance zijn getest over vier hardware/displayvarianten. **PASS:** 40/40 kandidaat-benaderingen bereikbaar vanaf de QA-spawn; minimum vrije afstand 10 relatieve eenheden. Testbewijs: `O01_FUNCTIONAL_RASTER_TEST_REPORT.json`.
- Deze raster-PASS is geen art- of runtime-goedkeuring. Interaction reach, facing/line-of-sight, spelermaat, snelheid, ingang/uitgang, fysieke schaal/fit en schermocclusie blijven OPEN/NOT_EVALUATED. De maskeroutline blijft uitgeschakeld.

### Gate 2 — model-, input- en savecontract — CONTRACT PASS / RUNTIME UITGESTELD TOT GATE 3

- Contract: `preproduction/O01_MODEL_INPUT_SAVE_CONTRACT_V0_1.md`; machine-readable decisions: `preproduction/O01_MODEL_INPUT_SAVE_CONTRACT_V0_1.json`.
- Paneelmapping onderscheidt de echte, alleen-lezen RelayModel-velden (`s.routes.A/B`, `s.jobs`, `s.receipt_count`, `s.ledger`, correct gelabelde relay/EVA-waarden) van de O-01 placeholder route, fake meters, computer power, ACK, receipt en check-in. O-01 krijgt geen nieuwe RelayModel-acties; `patch()` blijft alleen in S-04/`servers`-context.
- Inputcontract behoudt de host-WASD/pijlen, E en Escape. Browser-click-to-pathfind, de browser-reachwaarde en browserbeweging zijn niet overgenomen; O-01 reach, speed, veilige entry en exacte hotspots blijven open.
- Voorstel: bestaande save-envelope/base behouden; `player.scene` schema 3 voegt een versioneerbare `rooms.O-01` schema-1-state toe, die ook blijft staan als T-02/N-03/S-04 de actieve view is. Schema 1/2 blijven leesbaar; legacy saves krijgen IBM/off/standard alleen in geheugen totdat expliciet opnieuw wordt opgeslagen. O-01 relatieve posities blijven in `view.position`, niet in legacy XYZ.
- **PASS, serialization-only:** 35/35 Godot 4.8 headless fixtures met de bestaande `session_store.gd` en een schema-3 policy in `integration/t02-gate2-contract-check/`. Getest: oude model+position/schema-1/schema-2 T-02/N-03/S-04 saves, schema-3 O-01, ongeldige posities, computer-state-invarianten, patch/EVA-guards, checksum-/generatie-fallback en niet-destructieve writes. Alle fixtures gebruikten en verwijderden een unieke tijdelijke savebasis; geen echte saves geraakt. Bewijs: `preproduction/O01_GATE2_SAVE_TEST_REPORT.json`.
- Deze PASS is alleen contract- en serialisatiebewijs. De beschermde bronpolicy/store, room registry en scene zijn **niet** gewijzigd. Gate 3 heeft de runtime-, collision-aware save/load- en room-state-uitbreiding alleen in een disposable kopie toegevoegd en getest; promotie naar de beschermde bron en de reviewpunten hieronder blijven open.

### Gate 3 — additive implementatie in een geïsoleerde kopie — PASS

- De Godot 4.8-kopie `integration/t02-o01-runtime-check/t02-2d-proef/project/` bevat O-01 als extra room-configuratie met lokale handlers, schema-3 state en collision-aware save/load. `painted.tscn` blijft main scene; T-02/N-03/S-04, hun route en één `RelayModel` blijven behouden.
- Headless runtime: **106/106**, `integration/t02-o01-runtime-check/O01_GATE3_TEST_REPORT.json`.
- Save-viewcontract: **25/25**; T-02-unitregressies: **14/14**; T-02 revision-3 browserregressies: **25/25** in `integration/t02-o01-runtime-check/t02-2d-proef/herstart_t02/nieuw_ontwerp/RUNTIME_CHECKS.json`.
- Echte Godot-WebGL-browser, verse context, toetsenbord/muis: **49/49** in `integration/t02-o01-runtime-check/O01_WEB_RUNTIME_REPORT.json`. Getest: QA-entry/exit, reachable E-interactions, IBM→HP→WINBOT, optionele AW3225QF, lokale-only panelacties en schema-3 save/reload. Geen teleports of state-injectie.
- De buildmanifest-PCK is 5.488.884 bytes, SHA-256 `635dd92578ab934e6a100b98dfd54904b021e1b4f44ae81ec693cc92b304338b`.
- **Web-export assets — integriteitscontrole PASS, geen defect:** de `index.js` en `index.wasm` zijn in deze geïsoleerde build symlinks naar de gedeelde runtime onder `preview/t02-web/`; de eerdere bestandszoekactie volgde die links niet. HTTP GET gaf **200** voor `index.html` (2.593 bytes), `index.js` (282.807 bytes; SHA-256 `c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16`), `index.wasm` (32.012.415 bytes; SHA-256 `ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0`) en `index.pck` (5.488.884 bytes; hash hierboven); `COEP: require-corp` was aanwezig. Dit is export-serving/integriteitsbewijs, geen nieuwe gameplaywalkthrough of native-performancecertificering.
- Deze PASS is uitsluitend voor de disposable kopie. De beschermde `integration/t02-pilot-workspace/` is niet gewijzigd; 9/9 vastgelegde Gate-2-bronbestanden komen nog overeen en er zijn geen echte savebases benaderd. Er is geen spelerroute of fysieke-fitgoedkeuring toegevoegd.

### Gate 4 — review en promotiebesluit — REVIEW UITGEVOERD / PROMOTIE GEBLOKKEERD (NIET GESLOTEN)

- **Toegang/topologie — besluit voor nu:** houd O-01 QA-only, met de directe menu-entry en directe QA-terugkeer naar T-02. Geen fysieke deur, spelerroute, reguliere spawn of aansluiting op de huidige topologie toevoegen. Eventuele toekomstige spelerstoegang blijft een apart besluit.
- **Fysieke fit — `NOT_EVALUATED`:** de planraster geeft alleen een nominale buitencontour van circa 5.195×6.000 m; 2.94 m is een tekstlabel, geen gemeten vrije hoogte. De fitmatrix heeft 18/18 `NOT_EVALUABLE`-uitkomsten en het meetblad 0 ingevulde waarden van 47 capture-regels. Netto bay/deuren, site-survey, drie schaalankers, exacte SKU’s, supports, service-/lucht-/kabelruimte en transport-/draairoute ontbreken. Geen fysieke goedkeuring geven.
- **Aanvullende Drive-bronzoekactie:** gerichte bestandsnaamqueries op `survey`, `site measurement`, `meetstaat`, `as-built`, `CAD`, `bouwtekening` en `locatie` leverden geen bruikbare bron op. Extra full-text-queries op `meetstaat` en `inmeting` leverden nul resultaten; `as-built`, `bouwtekening`, `maatvoering`, `meetrapport` en `vrije hoogte` leverden brede, ruisgevoelige hits op, waaronder code-/ontwerppakketten. De bekeken broncode-archive `BEACON9_GEREDDE_BRONCODE_EN_SCHOONMAAKREGISTER.zip` bevat onder meer prototypewaarden 5.2×6.0 en 2.94, geen locatie-inmeting. `RUIMTESCHIL_EN_AANSLUITINGEN_v0.1.md` en `BRONCONTROLE_RUIMTESCHIL_v0.1.md` noemen 1 eenheid≈1 m expliciet voorlopig en laten netto-openingen/definitieve fysieke maten open. Dit is geen surveybewijs en bewijst niet dat elders in Drive geen survey bestaat; fysieke fit blijft `NOT_EVALUATED`.
- **Art/occlusie — visueel bekeken, niet goedgekeurd:** de vier toestanden zijn in de echte WebGL-runtime geïnspecteerd. `o01_room_art.gd` tekent procedurele relatieve blockoutvormen, geen definitieve geschilderde assets. De WINBOT-primary bedekt een deel van het route-display (529.4 R²; 24.62%); de optionele AW3225QF-toestand heeft nog 119.7 R² (5.57%) overlap. De bedoelde occlusie/leesbaarheid is niet goedgekeurd; de housing-maskerproxy is geen gevalideerde productie-occlusie. Het label `SERVICE / O-01` wordt aan de rechterrand afgeknipt.
- **Kandidaat-artpakket — intake/structuur geverifieerd, geen productiegoedkeuring:** `audit_candidate_intake.py` vond 24/24 geregistreerde PNG’s, 0 ontbrekende en 0 niet-geregistreerde; `validate_art_pack.py` slaagde. Het manifest kwalificeert 14 kandidaten met transparantie, markeert P03–P10 als alpha/compositie-QC-failures, en houdt P20’s oranje rompmarkering en de aanvullende front-view-cutouts in review. De losse HTML-preview is in alle vier states geladen zonder browserfouten, maar is game-disconnected en geen Godot-runtime; life-support-/routevlakken zijn daar niet als onafhankelijke occlusielagen gevalideerd. `finalProductionArtReady=false` en `runtimeReady=false`; geen kandidaat is in de Gate-3-Godot-runtime geïntegreerd of als definitieve art goedgekeurd. Zie de intake-contact sheets en `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`.
- **Headless hertest Gate 4 — PASS, QA-only:** met de op SHA-256 geverifieerde Godot 4.8-binary zijn `save_views.gd` 25/25, `regressions.gd` 14/14 en `o01_runtime.gd` 106/106 opnieuw geslaagd (145/145 totaal). Vastgelegd in `preproduction/O01_GATE4_HEADLESS_RERUN_V0_1.json`. Dit valideert alleen de disposable kopie.
- **Native performance/platform — niet gecertificeerd:** de browserrun gebruikt headless Chromium met software-WebGL/SwiftShader; dit is geen native-renderbenchmark. In deze sandbox is geen `DISPLAY` of Xvfb beschikbaar en er is geen doelhardwareprofiel vastgelegd. Native Windows/target performance is daarom niet als pass gemeld.
- **Promotiebesluit — NO-GO voor de beschermde bron:** Gate 4 is beoordeeld voor zover de beschikbare bewijsstukken toelaten, maar blijft open. Verplaats of kopieer geen Gate-3-code of kandidaat-art naar de beschermde bron totdat de fysieke bron/fit, art/occlusie en eventuele spelerstoegang expliciet zijn gereviewd. Daarna pas volledige regressie-/savecompatibiliteit op een nieuwe disposable bronkloon uitvoeren en de beschermde hashvergelijking herhalen.

## 6. Huidige stand en resterende vrijgavepoorten

**Afgerond:** Gate 0 (bronherstel/status/build), Gate 1 (40/40 digitale swept-collisionkandidaten), Gate 2 (35/35 serialisatiecontract) en Gate 3 (106/106 headless, 49/49 echte WebGL-browser, 25/25 T-02 revision-3-browserregressies; aanvullend 25/25 save-view en 14/14 T-02-unitregressies). De Gate-3-code staat uitsluitend in `integration/t02-o01-runtime-check/`.

**Besluiten nu:** O-01 blijft QA-only, zonder spelerroute of fysieke deur. De QA-exit gaat direct naar T-02. De beschermde `integration/t02-pilot-workspace/` is ongemoeid. Geen fysieke fit of hardwaregoedkeuring is afgegeven.

**Resterend voor Gate 4-sluiting:**

1. Een goedgekeurde as-built/CAD- of locatie-surveybron, exacte geselecteerde hardware/SKU’s, netto openingen, support/load-bewijs, drie niet-collineaire schaalankers en service-/transportclearances. De gerichte Drive-naamzoekactie vond niets bruikbaars; de fitmatrix blijft `NOT_EVALUABLE`. Vervang dit niet door nominale tekeningmaten.
2. Definitieve artbeslissing en zicht-/occlusiereview van alle vier toestanden. Behandel de WINBOT-route-displayoverlap, housing-maskerproxy, afgeknipte `SERVICE / O-01`-label en de kandidaat-art-QC-failures/open cutouts als reviewpunten; de huidige Godot-runtime blijft procedurele blockout.
3. Een benoemd native doelplatform/hardwareprofiel voor een zinvolle rendering-/performanceproef. De headless SwiftShader-browserresultaten gelden daar niet als vervanging voor.
4. Pas na bovenstaande reviews: aparte promotiebeslissing voor de beschermde bron, gevolgd door volledige T-02/N-03/S-04/save-regressies op een verse disposable kloon en opnieuw gecontroleerde bronhashes.

De veiligste autonome default blijft de huidige QA-only route. Geen van deze open punten rechtvaardigt op zichzelf een spelerroute, fysieke-fitpass, artgoedkeuring of native-performancepass.
