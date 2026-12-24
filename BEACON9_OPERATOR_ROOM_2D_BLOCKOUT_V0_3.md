# BEACON 9 — Operator / Main Control Room
## 2D blockoutvoorstel v0.3 — space-view en animatielagen

**Status:** v0.3 behoudt de door de gebruiker gekozen ruimtelijke compositie en verwerkt de goedgekeurde art-/settingrichting: bestaande geschilderde pixelartstijl, een groot versterkt ruimtestationraam en meestal lege space met zeldzame dockingtraffic. Optie 2 is nu gekozen en opgeslagen als `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png`; dit is een art-/settingconcept, geen productieklare eind-art of bewijs voor exacte compositie, maten, devices, collision, animatie of runtime. De mapping blijft een 2D-voorstel: geometrie en hardware-fit zijn niet gemeten of goedgekeurd; animatietiming en runtime zijn niet geïmplementeerd. De 720×540-posities zijn relatieve beeldankers, geen fysieke maten.

## 1. Vastgelegde ontwerpeisen

- De Operator Room en Main Control Room zijn dezelfde ruimte.
- De kamer en alle mapping zijn **2D**; de presentatie gebruikt een ¾-compositie die in één beeld leesbaar blijft.
- Een **groot, versterkt meerdelig ruimtestationraam** staat achter de centrale displayzone; de buitenkant toont meestal rustige, grotendeels lege space. Af en toe mag een docking ship als aparte 2D-animatielaag verschijnen.
- Gebruik de al goedgekeurde BEACON 9-stijl: samenhangende geschilderde pixelart in de sfeer van een jaren90-scifi-adventure; verweerd staal, gedempt blauwgrijs en beige, spaarzaam mosterdgeel, koel plafondlicht, warme taaklamp en groen CRT-fosfor. Geen photorealistische/glanzende 3D- of vectorblokstijl.
- Het display-/consolegebied, de operator en de stoel staan op één centrale as.
- Het bureau wikkelt om drie zijden en blijft open aan de toegangszijde.
- De ruimte voelt warm en bewoond, maar de werkvlakken blijven vrij van decoratieve rommel.
- Relay-/routekeuze en communicatie zijn de primaire taken. Routes zijn voorstellen die de speler kan aanpassen op snelheid, betrouwbaarheid, capaciteit, privacy/traceerbaarheid en context.
- Lucht, energie en life-support hebben een afzonderlijke, goed zichtbare statusweergave.
- Herkenbare fysieke bediening is gewenst; een toetsenbord is niet nodig voor normaal spel.
- Computerupgrades vervangen de **complete computerunit**. Apparatuur in deze kamer is niet door de speler te repareren.
- De achterzijde blijft onderdeel van dezelfde console en kan optioneel in een 2D-inspectieweergave worden bekeken.
- Mapping, occlusion en collision gelden voor de ruimte, de complete computerbehuizingen én de onderdelenindeling.

## 2. Voorgestelde compositie

```text
ACHTERWAND / GROOT VERSTERKT RUIMTESTATIONRAAM
┌──────────────────────────────────────────────────────────────┐
│  LIFE-SUPPORT*      ROUTE       HOOFDVERBINDING    COMMUNICATIE│
│  apart display       scherm          scherm           scherm   │
│                                                              │
│  ┌──────────── DESK WRAPT DRIE ZIJDEN ────────────────────┐   │
│  │ fysieke controls       centrale console       controls │   │
│  └───────┐                                          ┌─────┘   │
│          │              OPERATOR + STOEL            │         │
│          └──────── OPEN TOEGANGSZIJDE ──────────────┘         │
│                    hoofdaanloop / spawn                       │
└──────────────────────────────────────────────────────────────┘

* De aparte life-supportweergave blijft op de linker terugloop zichtbaar.
  De exacte zijde kan nog worden gespiegeld als de occlusion-map dat vraagt.
```

Dit schema geeft **functionele zones**, geen definitieve pixeltekening. De uiteindelijke ¾-art mag perspectief en overlap gebruiken, zolang de middenas, open toegangszijde, schermleesbaarheid en vrije loopruimte behouden blijven. De vorige gegenereerde berg-/observatietoren-achtergrond is uitsluitend een compositieplaceholder: geen aarde-uitzicht, control tower of glazen atrium in de bedoelde eindsetting.

### Schermrollen — voorstel

1. **Centrale hoofdmonitor:** huidige eindpunten, verbindingsstatus en de voorgestelde route; dit is het scherm dat bij de computer-generatie past.
2. **Linker hulpscherm:** routevergelijking en trade-offs, met de speler als laatste beslisser.
3. **Rechter hulpscherm:** communicatie, betrokken partijen en relevante ontvangst-/traceerstatus.
4. **Apart life-supportscherm:** lucht, energie en levensondersteuning; permanent herkenbaar en niet verstopt in een communicatiemenu.

De precieze schermtelling en monitorparen zijn voorstellen. De hoofdschermen blijven rond het centrum gegroepeerd; er komt geen extra scherm zonder duidelijke functie.

### Controls — voorstel

- Een fysieke route-/kanaalselector met herkenbare draaibeweging.
- Een kleine groep route-aanpassingen voor de relevante afwegingen; geen grote rij dubbel uitgevoerde knoppen.
- Duidelijk onderscheid tussen **bevestigen/verbinden** en **afbreken/loskoppelen**.
- Statuslampjes/labels ondersteunen de scherminformatie; belangrijke feedback steunt niet alleen op kleur.
- Geen standaardtoetsenbord. Een verborgen of later ontgrendelde diepe invoerfunctie blijft optioneel.

De controls hierboven zijn functionele voorstellen, geen nieuwe vastgelegde spelacties. De uiteindelijke actie-ID's moeten aansluiten op bestaande BEACON 9-systemen.

## 3. Objectenlijst voor de eerste kamer

| Groep | Objecten in de blockout | Ontwerpnotitie |
|---|---|---|
| Ruimteschil | vloer-/wandvlak, groot versterkt meerdelig viewport, pressure-frame/mullions, beperkte wandafwerking | Het raam blijft breed achter de hoofdschermen en leest als onderdeel van een ruimtevaartuig-bulkhead; exacte paneelindeling OPEN. Buitenview heeft een statische lege-space-basis en aparte zeldzame ship-overlay. |
| Console | één doorlopende ¾/U-vormige desk, centraal werkblad, twee teruglopen, open toegangsopening | Collision volgt de werkelijke 2D-silhouet; het frontvlak kan de voorgrond-occlusion vormen. |
| Operatorplek | centrale stoel, zittende operator-anker, veilige approach | Stoel en desk blokkeren de speler niet op de route van de ingang naar de bedieningsplek. |
| Hoofdinterface | route-, hoofdverbinding- en communicatiedisplay | Schermvlakken blijven leesbaar vanaf de operator-ankerpositie. |
| Veiligheidsinterface | afzonderlijk lucht-/energie-/life-supportdisplay | Blijft zichtbaar vanuit de bedieningszone zonder de hoofdinterface te domineren. |
| Controls | route-selector, compacte instelcontrols, bevestig-/verbreekbediening, statuslabels | Acties en state-bindings blijven OPEN totdat ze aan bestaande gameplay zijn gekoppeld. |
| Computerbay | één actieve complete computerunit per speltoestand, geïntegreerd in dezelfde console | Geen interne module-upgrades en geen spelerreparatie. |
| Achterzijde console | connector-/labelzone, kabelgeleiding, toegang tot de complete unit | Onderdeel van dezelfde console; de inspectie is een alternatieve 2D-weergave van datzelfde object. Connectoren worden niet verzonnen. |
| Sfeerdetails | één taaklamp, bescheiden persoonlijke opbergruimte en hoogstens één klein persoonlijk object | Warm/domestiek, buiten de interactie- en zichtlijnen. Geen stapels props op het consoleblad. |

## 4. Computerprogressie en 2D-behuizingsmappen

Elke toestand gebruikt dezelfde kamerindeling, maar krijgt een **eigen 2D-computermap**. De collision-/occlusion-geometrie wordt dus niet hergebruikt alsof alle behuizingen even groot of even gevormd zijn.

| Toestand | Computer | Schermvoorstel | Mapping die nodig is |
|---|---|---|---|
| Start | IBM PC/AT 5170 | IBM 5151-monochrome CRT; Hercules is de adapter, niet het scherm | Buitencontour, CRT-silhouet, zichtbare bediening, ventilatie/openingen en rear I/O volgens referentie. |
| Midden | HP Z800 | HP ZR22w als bescheiden stap omhoog; LP2475w blijft alternatief | Z800-behuizingscontour, monitor/stand, zichtbare front-/rear-zones en vrije vervangroute. |
| Eind, normaal | InWin WINBOT | Futuristisch standaardscherm nog niet definitief; AW3423DW is eerder voorgesteld, maar tijdperk/fit moet worden nagekeken | Sferische WINBOT-contour en stand als eigen 2D-silhouet; grotere exclusion-/occlusion-zone waar nodig. |
| Eind, optionele Easter egg | WINBOT + witte Alienware AW3225QF | Alleen via Nexuz; geen reguliere voorraad of verplichte upgrade | Zelfde kamerstate met eigen monitorcontour, zichtbare Alienware-logozone en afzonderlijk gevalideerde occlusion. |

**Behuizing-/onderdelenkaart per generatie:** een 2D-buitenaanzicht voor plaatsing en collision, plus een aparte 2D-referentie-indeling voor de relevante interne onderdelen, frontbediening en aansluitzijde. De interne indeling is visuele/ontwerpdocumentatie; onderdelen worden geen repareerbare interacties tenzij de bestaande game dit al ondersteunt.

**Montage/plaatsing — voorstel, niet besloten:** in de IBM-startstate plaatst v0.2 de complete 5170-unit kwalitatief onder de IBM 5151-kandidaat, zoals de gekozen compositie die leest. Het grote rechterpaneel is apart gemapt als servicezijde van dezelfde console, niet als de IBM-behuizing. Dit bewijst geen fysieke montage of verwijderroute; een uitneembare drager blijft slechts één optie. Rails, connectoren, kabels, verwijderruimte en de plaatsing van HP/WINBOT blijven OPEN en kunnen per complete computerunit verschillen.

## 5. 2D-mapping: lagen en controles

| Laag | Wat wordt ingetekend | Controle vóór art |
|---|---|---|
| `visible` | raam, desk-/consolecontouren, monitoren, behuizingen, stoel, bediening en sfeerdetails | Blijft de functionele hiërarchie op één ¾-beeld leesbaar? |
| `walk` | ingang, centrale approach en route langs een consolezijde naar de inspectie-/servicekant | Is de route door de open zijde vrij, ook met stoel en elke hardwarevariant? |
| `collision` | deskbody, stoel, complete computerbehuizing/stand en vaste obstakels | Geen ongewenste overlap; clearance rond de speler en rond de vervangroute controleren. |
| `occlusion` | desk-front, stoel/operator, monitorranden, computerbehuizingen en kabel-/randvormen | Handmatig controleren vanuit de relevante 2D-views: geen scherm, control of label onbedoeld afgedekt. |
| `interaction` | hoofdschermen, fysieke controls, life-supportstatus en rear-inspection-/vervangpunt | Approach en bereik passen bij de bestaande spelacties; onbesliste acties blijven OPEN. |
| `device` / `parts` | console, computerunit, monitoren en per computer de gemapte visuele onderdelen | Elk onderdeel heeft een bron of expliciete OPEN-status; niets wordt stilzwijgend als gemeten gemarkeerd. |
| `animation` | statische viewport-/pressure-frame, lege-space-basis en transparante docking-ship-overlay | Scheepslaag blijft meestal verborgen, wordt alleen als ambient beeld getoond en wordt achter het frame/door de aperture-masker geclipt. Trigger, timing, route en frames OPEN; geen nieuwe gameplayactie. |

De bestaande MeasureFirst-workbench kan deze geometrie als 2D-concept bewaren en eenvoudige route-/spelersradiuscontroles doen. Occlusion blijft een handmatige visuele beoordeling; de workbench genereert geen art en past de mapping niet toe in de game.

## 6. Werkvolgorde vóór art

1. Dit voorstel gebruiken als complete object-/functiebasis.
2. Per echt hardwaremodel betrouwbare 2D-referenties en afmetingen verzamelen; alle voorgestelde monitorparen blijven voorlopig.
3. De basisruimte, de vier computerstates en de viewport-lagen (static frame, mostly-empty-space base, zeldzame ship-overlay) als afzonderlijke 2D-mappen uitwerken.
4. Collision, loopruimte, servicebenadering, zichtlijnen en occlusion per state nalopen.
5. Eén gebundelde review van de complete blockout, met `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png` uitsluitend als gekozen art-/settingreferentie; wijzigingen verwerken.
6. Pas na de gebundelde review finale ruimte-art en losse animatielagen produceren. De conceptplaat vervangt geen exacte 2D-mapping, pixel-artframes, docking-ship-sprites of runtimewerk.

## 7. Open punten die ik niet als feiten vastleg

- Exacte kamermaat/pixelschaal en de uiteindelijke projectie binnen de ¾-beeldtaal.
- Definitieve monitormodellen, vooral de gewone WINBOT-monitor.
- De exacte montage, connectoren en volledige uittrek-/vervangroute van de computerunit.
- Model-specifieke interne indelingen totdat ze aan betrouwbare referenties zijn gecontroleerd.
- De exacte plaatsing van controls en hun actie-ID's na toetsing aan de bestaande game-mechanics.
- Paneel-/mullionindeling en exacte aperture-masker van het grote stationraam.
- Dockingschip-silhouet, beweging, timing, frequentie, parallax en triggerbron; alleen bestaande ambient-/tijdsystemen gebruiken als die bestaan.

Deze punten blokkeren een **eerste blockoutvoorstel** niet; ze moeten wel worden opgelost of expliciet als voorlopige keuze gemarkeerd vóór finale geometrie en art.

## 8. Space-window, huidige artstijl en animatieplan

**Optie 2 is bevestigd en opgeslagen** als `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png` (1824×1376). Dit is de gekozen conceptplaat voor de BEACON 9-artstijl en space-setting: een groot versterkt ruimtestationraam met een rustige, meestal lege sterrenruimte; er is geen docking ship in de basisplaat, zodat dat later een afzonderlijke animatielaag kan blijven. De oudere `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` blijft uitsluitend een **compositie-/layoutreferentie**; de aardse berg-/observatietoren-view en fotorealistische afwerking daarvan zijn vervangen. De keuze bevestigt alleen de visuele richting — niet maten, exacte geometrie/compositie, device-mapping, collision, gameplay, animatie-implementatie of runtimegedrag. Het raam-/docking-shipplan blijft een voorstel; de animatie is niet geïmplementeerd.

### Vastgelegde art- en settingrichting

- **Bestaande goedgekeurde stijl:** samenhangende geschilderde pixelart in de sfeer van een jaren90-scifi-adventure; tactiele verweerde staalplaten; gedempt blauwgrijs en beige apparatuur; spaarzame mosterdaccenten; koel plafond-TL, ingetogen warm taaklicht en lokaal groen CRT-fosfor; één geloofwaardig ruimteperspectief en coherent vloercontact.
- **Ruimte:** duidelijk binnen een space station/orbital habitat. Het raam is heel groot, maar constructief onderdeel van een pressure hull: brede multi-pane aperture, stevige drukbestendige rand, zichtbare structurele ribben/mullions en afdichtingen. Het moet niet lezen als een glazen atrium, vliegtuig-/control-tower of aardse observatietoren.
- **Standaard view:** meestal rustige, grotendeels lege space met hoogstens wat verre sterren. Geen berglandschap, aarde-horizon of drukke nebula als permanent beeld.
- **Incidentele view:** af en toe een docking ship dat als aparte 2D-laag nadert, door een deel van het raam beweegt of kort bij een dockingpositie blijft en daarna vertrekt. Dit is ambient beeld, geen interactie, missiehint of nieuwe gameplaymechaniek.

### 2D-animatielagen — voorstel, niet geïmplementeerd

| Laag | Gedrag | Mapping-/runtimegrens |
|---|---|---|
| Stationframe en mullions | Statisch, vóór de buitenview; groot reinforced viewport in de achterwand. | Framevorm, paneelaantal en maskers OPEN; handmatige occlusiereview vereist. |
| Space-base | Statische achtergrond, meestal bijna leeg; hoogstens subtiele verre sterren. | Afzonderlijke 2D-image/layer achter het frame, geclipt binnen de aperture. |
| Docking-ship overlay | Meestal verborgen; verschijnt zelden, nadert/beweegt of blijft kort bij de dockingzone, vertrekt daarna. | Transparante sprite/layer; path, snelheid, frames, duur, frequentie en easing OPEN. Ship blijft achter frame/mullions geoccludeerd. |
| Trigger/state | Alleen ambient; dezelfde viewportlogica in alle vier computerstates. | Zoek eerst naar een bestaand tijd-/ambient-systeem. Geen nieuwe gameplaytrigger of communicatieactie verzinnen. |

Het v0.3-JSON reserveert per kamerstate een statische `window-space-base` én een aparte `window-docking-ship-layer` met één `movement`-animatieanker (`status: reserved`). `duration: 1` is alleen een validator-placeholder, **geen timingbesluit**. De animatie-checklist, artframes, trigger, timing, maskers en runtime-binding blijven OPEN; MeasureFirst animeert of implementeert niets.

### Ruimtelijke mapping blijft dezelfde v0.2-interpretatie

De IBM 5170 blijft als complete unit onder de centrale CRT voorgesteld; het rechterpaneel blijft de servicezijde van dezelfde console. De life-supportmonitor staat links; stoel-silhouet, contactcollision en occlusion blijven afzonderlijke mappings. De raamwijziging verandert de kamer-/computerprogressie niet en voegt geen 3D-doel toe.

## 9. Bestanden en statische controle

- `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json` — vier alternatieve toestanden; 132 2D-elementen, 8 device-mappings, collision-/occlusion-/interaction-proxies, twee routes per state, een lege-space-basis en een apart gereserveerd docking-ship-motion-slot per state.
- `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START_SPACE_PIXELART_V03.png` — gekozen optie 2, 1824×1376; gegenereerde art-/settingconceptplaat met een ruimtestationraam en lege-space-basis. Alleen visuele richting; geen finale productie-art of goedkeuring van geometrie, maten, hardware, gameplay, animatie of runtime.
- `BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` — uitsluitend de oudere compositie-/layoutreferentie; de terrestrische buitenwereld en fotorealistische afwerking zijn vervangen en niet de gewenste eindrichting.
- `BEACON9_OPERATOR_ROOM_REVIEW_BOARD_V0_3.png` — conceptplaat en 2D-map naast elkaar, bewust niet over elkaar gelegd of uitgelijnd.
- `BEACON9_OPERATOR_ROOM_MAPPING_SCHEMATIC_V0_3.png` — losse laag-schematische weergave van de IBM-startstate in relatieve units.
- `BEACON9_OPERATOR_ROOM_ART_BULK_PREP_V0_1.md`, `BEACON9_OPERATOR_ROOM_ART_BULK_PROMPTS_V0_1.md`, `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json` en `BEACON9_OPERATOR_ROOM_ART_BULK_EXTERNAL_HANDOFF_V0_1.md` — bulk-artinventaris, 24 zelfstandige image-prompts, vector-/maskertaken, outputcontract, twee externe AI-handoffs en open productiepoorten. Alle 24 kandidaatbeelden zijn nu aanwezig: tien eerste kandidaten plus zeven geïmporteerde AI #1-kandidaten en zeven geïmporteerde AI #2-kandidaten met echte transparantie. Alle blijven ongoedgekeurde concept-assets; maatvoering en hardwarefideliteit zijn niet vastgesteld. De eerste set cutouts P03–P10 blijft alpha-QC-failing.
- `BEACON9_OPERATOR_ROOM_ART_REFS/` — duurzame kopieën van de goedgekeurde N03/S04-stijlbeelden en stijlnotitie; gebruikt voor stijl, niet voor hun geometrie.
- `tools/operator-room-art/build_review_board.py` en `validate_art_pack.py` — herbouw en controle van de review-/prepbestanden.
- De lokale `core.validate_document`-controle vond **0 technische fouten** (`technicalPassed=true`). `passed=false` blijft terecht staan: **232 meet-/verificatiepunten** zijn OPEN. De gekozen PNG is de enige nieuwe gegenereerde ruimte-art; review board en schematic zijn afgeleide reviewgraphics. Er zijn geen gemeten afmetingen, animatieframes/timing of runtimegoedkeuring geregistreerd.
- Alle **8/8** eenvoudige route-samples passeerden met de huidige conceptgeometrie. Dat bewijst geen volledige bereikbaarheid, occlusion, vensteranimatie, Godot/runtime-gedrag of playtest.
- De animatie is uitsluitend als mapping-slot gereserveerd. De gekozen PNG is alleen een art-/settingconcept; finale ruimte-assets, docking-ship-sprites/frames, paneel-/occlusionmaskers, bestaand ambient-triggerpad, timing en runtime-binding blijven latere taken vóór productie/implementatie.

---

**Niet goedgekeurd:** v0.3 is een 2D-voorstel met expliciete visuele animation-slot, geen finale art of runtimewerk. `passed=false` en de OPEN-status zijn bewust behouden.
